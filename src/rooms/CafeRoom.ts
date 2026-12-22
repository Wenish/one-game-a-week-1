import { Room, type Client, type Delayed } from "colyseus";
import { CafeState, MonsterState, MoonState, SideState, type Phase } from "./schema/CafeState.js";
import { nextAction } from "../shared/bot.js";
import { PLANET_IDS, buildDeck, type PlanetId } from "../shared/cards.js";
import { BOT_WAIT_SECONDS, FINISHER_SECONDS, MOONS, RECONNECT_SECONDS, TURN_SECONDS } from "../shared/constants.js";
import {
  act, attack, clash, createMatch, finishTurn, isContested, startTurn, whyNot,
  type Action, type GameEvent, type Match,
} from "../shared/rules.js";

const GUESTS = ["Mochi", "Espresso", "Crumpet", "Biscotti", "Matcha", "Churro", "Truffle", "Cocoa", "Waffle", "Chai"];
const BOT_NAME = "Barista Bot";

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/** Fills whatever wasn't picked, or wasn't valid, with random planets. */
function choosePlanets(picked: unknown): PlanetId[] {
  const valid = PLANET_IDS.filter((id) => Array.isArray(picked) && picked.includes(id));
  return [...valid, ...shuffle(PLANET_IDS.filter((id) => !valid.includes(id)))].slice(0, 2);
}

const isId = (value: unknown): value is number => Number.isInteger(value);

/** Copies only the known fields of an action, or returns null when it isn't one. */
function readAction(data: any): Action | null {
  if (data?.type === "move" && isId(data.monster) && isId(data.to)) {
    return { type: "move", monster: data.monster, to: data.to };
  }
  if (data?.type === "pick" && isId(data.card)) { return { type: "pick", card: data.card }; }
  if (data?.type === "play" && isId(data.card)) {
    return {
      type: "play", card: data.card,
      monster: isId(data.monster) ? data.monster : undefined,
      moon: isId(data.moon) ? data.moon : undefined,
    };
  }
  return null;
}

export class CafeRoom extends Room<{ state: CafeState }> {
  maxClients = 2;
  maxMessagesPerSecond = 30;
  /** Seconds to connect after getting a seat. A slow computer needs 10 or more. */
  seatReservationTimeout = 30;
  state = new CafeState();

  /** Multiplies every pause between steps. Tests lower it. */
  pace = 1;

  match: Match | null = null;
  /** Session id per seat, "" for a free seat or a bot. */
  private seats = ["", ""];
  private botTimer: Delayed | null = null;
  private first = Math.random() < 0.5 ? 0 : 1;

  messages = {
    /** Sent once the client listens to messages, so it can't miss its first hand. */
    ready: (client: Client) => this.sendHand(client),
    act: (client: Client, data: unknown) => {
      const action = readAction(data);
      const seat = this.seats.indexOf(client.sessionId);
      if (!action || !this.canAct(seat)) { return; }
      const reason = whyNot(this.match, seat, action);
      if (reason) { return client.send("refused", reason); }
      this.publish(act(this.match, seat, action));
    },
    endTurn: (client: Client) => {
      if (this.canAct(this.seats.indexOf(client.sessionId))) { this.resolveTurn(); }
    },
    rematch: (client: Client) => {
      const side = this.state.sides[this.seats.indexOf(client.sessionId)];
      if (this.state.phase !== "over" || !side) { return; }
      side.rematch = true;
      this.tryRematch();
    },
  };

  onCreate() {
    for (let i = 0; i < 2; i++) { this.state.sides.push(new SideState()); }
    for (let i = 0; i < MOONS; i++) { this.state.moons.push(new MoonState()); }
    this.state.seconds = BOT_WAIT_SECONDS;
    this.clock.setInterval(() => this.everySecond(), 1000);
  }

  onJoin(client: Client, options: any) {
    const seat = this.seats.indexOf("");
    this.seats[seat] = client.sessionId;
    const side = this.state.sides[seat];
    const taken = this.state.sides[1 - seat].name;
    side.name = shuffle(GUESTS.filter((name) => name !== taken))[0];
    side.bot = false;
    side.connected = true;
    side.planets.clear();
    side.planets.push(...choosePlanets(options?.planets));
    if (!this.seats.includes("")) { this.startMatch(); }
  }

  onDrop(client: Client) {
    // Before and after a match there's nothing to come back to: free the seat at once.
    if (this.state.phase === "waiting" || this.state.phase === "over") { return; }
    this.state.sides[this.seats.indexOf(client.sessionId)].connected = false;
    this.allowReconnection(client, RECONNECT_SECONDS).catch(() => {});
  }

  onReconnect(client: Client) {
    this.state.sides[this.seats.indexOf(client.sessionId)].connected = true;
    this.sendHand(client);
  }

  onLeave(client: Client) {
    const seat = this.seats.indexOf(client.sessionId);
    if (seat === -1) { return; }
    this.seats[seat] = "";
    if (this.state.phase === "waiting") {
      this.state.sides[seat].name = "";
    } else {
      this.seatBot(seat);
      if (this.state.phase === "over") { this.tryRematch(); }
      if (this.state.phase === "playing" && this.state.turn === seat) { this.scheduleBot(); }
    }
  }

  private canAct(seat: number) {
    return this.match !== null && seat !== -1 && this.state.phase === "playing" && this.match.turn === seat;
  }

  private seatBot(seat: number) {
    const side = this.state.sides[seat];
    side.name = BOT_NAME;
    side.bot = true;
    side.connected = true;
    if (side.planets.length === 0) { side.planets.push(...choosePlanets(null)); }
  }

  private everySecond() {
    const { state } = this;
    if (state.phase === "waiting" && this.clients.length === 1) {
      if (state.seconds > 0) { state.seconds--; }
      if (state.seconds === 0) {
        this.seatBot(this.seats.indexOf(""));
        this.startMatch();
      }
    } else if (state.phase === "playing") {
      if (state.seconds > 0) { state.seconds--; }
      if (state.seconds === 0) { this.resolveTurn(); }
    }
  }

  private startMatch() {
    this.lock();
    const planets = this.state.sides.map((side) => [...side.planets] as PlanetId[]);
    this.match = createMatch(planets, planets.map((pair) => shuffle(buildDeck(pair))), this.first);
    for (const side of this.state.sides) { side.rematch = false; }
    this.beginTurn();
  }

  private tryRematch() {
    const { sides } = this.state;
    if (sides.every((side) => side.bot || side.rematch) && sides.some((side) => side.rematch)) {
      this.first = 1 - this.first;
      this.startMatch();
    }
  }

  private beginTurn() {
    const events = startTurn(this.match);
    this.state.phase = "playing";
    this.state.seconds = TURN_SECONDS;
    this.publish(events);
    if (this.state.sides[this.match.turn].bot) { this.scheduleBot(); }
  }

  private scheduleBot() {
    this.botTimer?.clear();
    this.botTimer = this.clock.setTimeout(() => {
      if (this.state.phase !== "playing" || !this.state.sides[this.match.turn].bot) { return; }
      const action = nextAction(this.match, this.match.turn);
      if (!action) { return this.resolveTurn(); }
      this.publish(act(this.match, this.match.turn, action));
      this.scheduleBot();
    }, 1300 * this.pace);
  }

  /** Ends the turn step by step, with pauses so players can follow each clash. */
  private resolveTurn() {
    this.state.phase = "resolving";
    const wait = (ms: number, next: () => void) => this.clock.setTimeout(next, ms * this.pace);
    const clashFrom = (moon: number) => {
      while (moon < MOONS && !isContested(this.match, moon)) { moon++; }
      if (moon === MOONS) { return finish(); }
      const before = attack(this.match, moon);
      if (before.length === 0) { return clashOn(moon); }
      this.publish(before);
      wait(900, () => { if (isContested(this.match, moon)) { clashOn(moon); } else { clashFrom(moon + 1); } });
    };
    const clashOn = (moon: number) => {
      this.broadcast("events", [{ type: "clash", moon }] satisfies GameEvent[]);
      wait(500, () => {
        this.publish(clash(this.match, moon));
        wait(900, () => clashFrom(moon + 1));
      });
    };
    const finish = () => {
      const events = finishTurn(this.match);
      const won = this.match.winner !== -1;
      if (won) { this.state.phase = "finisher"; }
      this.publish(events);
      if (won) {
        wait(FINISHER_SECONDS * 1000, () => { this.state.phase = "over"; });
      } else {
        wait(events.length > 0 ? 900 : 200, () => this.beginTurn());
      }
    };
    clashFrom(0);
  }

  private sendHand(client: Client) {
    const seat = this.seats.indexOf(client.sessionId);
    const side = this.match?.sides[seat];
    client.send("hand", { seat, cards: side?.hand ?? [], looking: side?.looking ?? [] });
  }

  /** Copies the match into the synchronized state, and tells clients what happened. */
  private publish(events: GameEvent[]) {
    const { match, state } = this;
    state.round = match.round;
    state.turn = match.turn;
    state.first = match.first;
    state.sudden = match.sudden;
    state.winner = match.winner;
    state.winMoon = match.winMoon;
    match.sides.forEach((side, seat) => {
      const { flipped, energy, score } = side;
      Object.assign(state.sides[seat], { flipped, energy, score, hand: side.hand.length, deck: side.deck.length });
    });
    match.moons.forEach((moon, i) => Object.assign(state.moons[i], moon));
    const alive = new Set(match.monsters.map((m) => String(m.id)));
    for (const id of [...state.monsters.keys()]) {
      if (!alive.has(id)) { state.monsters.delete(id); }
    }
    for (const m of match.monsters) {
      const id = String(m.id);
      const known = state.monsters.get(id);
      if (known) { Object.assign(known, m); } else { state.monsters.set(id, new MonsterState(m)); }
    }
    if (events.length > 0) { this.broadcast("events", events); }
    for (const client of this.clients) { this.sendHand(client); }
  }
}

export type { Phase };
