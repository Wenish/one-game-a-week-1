import { Room, matchMaker, type Client } from "colyseus";
import type { CafeRoom } from "./CafeRoom.js";
import { GuestState, createLobbyState, type LobbyState } from "./schema/LobbyState.js";
import { activeSeat } from "../shared/rules.js";
import { GUEST_NAMES, LOBBY_CLIENTS, TABLES, chairSpot, cleanChat, clearSpot, step, writePreview, type Walker } from "../shared/lobby.js";

/** The browser closed or reloaded the page: that guest isn't coming back under the same session. */
const PAGE_GONE = 1001;
const RECONNECT_SECONDS = 20;
/** How often the miniature matches on the tables are redrawn. */
const PREVIEW_MS = 2000;
/** A guest can say one thing this often, and a few at once after a pause. */
const CHAT_MS = 1500, CHAT_BURST = 4;

const isNumber = (value: unknown): value is number => Number.isFinite(value);
const pick = <T>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

/** The café floor. Guests walk around, and each table is where one CafeRoom is played. */
export class LobbyRoom extends Room<{ state: LobbyState }> {
  maxClients = LOBBY_CLIENTS;
  maxMessagesPerSecond = 40;
  seatReservationTimeout = 30;
  state = createLobbyState();

  private walkers = new Map<string, Walker>();
  /** Until when each guest has used up what they may say. */
  private chatted = new Map<string, number>();
  /** The CafeRoom at each table, "" when free. */
  private matches = TABLES.map(() => "");
  /** Sitting down waits for the matchmaker, so guests are served one at a time. */
  private queue: Promise<void> = Promise.resolve();

  messages = {
    /** A direction to walk in, or a spot to walk to. */
    walk: (client: Client, data: any) => {
      const walker = this.walkers.get(client.sessionId);
      if (!walker) { return; }
      if (isNumber(data?.dx) && isNumber(data.dz)) {
        Object.assign(walker, { dx: Math.sign(data.dx), dz: Math.sign(data.dz), goal: null });
      } else if (isNumber(data?.x) && isNumber(data.z)) {
        Object.assign(walker, { dx: 0, dz: 0, goal: clearSpot({ x: data.x, z: data.z }) });
      }
    },
    /** Sit down at a table, or at whichever suits when none is given. Answers "seat" or "refused". */
    sit: (client: Client, data: any) => {
      const { ticket, planets } = data ?? {};
      const table = Number.isInteger(data?.table) && data.table in TABLES ? data.table as number : null;
      this.enqueue(async () => {
        const guest = this.state.guests.get(client.sessionId);
        if (!guest || guest.table !== -1 || guest.away) { return; }
        try {
          client.send("seat", { ticket, reservation: await this.seat(guest, table, planets) });
        } catch {
          this.stand(client.sessionId);
          client.send("refused", { ticket, reason: "That table was just taken" });
        }
      });
    },
    /** Watch the match at a table, without sitting down. Answers like "sit". */
    watch: (client: Client, data: any) => {
      this.enqueue(async () => {
        const guest = this.state.guests.get(client.sessionId);
        if (!guest || guest.table !== -1 || guest.away) { return; }
        const { ticket, table } = data ?? {};
        try {
          client.send("seat", { ticket, reservation: await this.watch(table) });
        } catch {
          client.send("refused", { ticket, reason: "That match can't be watched right now" });
        }
      });
    },
    /** Says something to everyone on the floor. It isn't kept anywhere. */
    chat: (client: Client, data: any) => {
      const guest = this.state.guests.get(client.sessionId);
      const text = cleanChat(data);
      if (!guest || !text) { return; }
      const now = Date.now();
      const until = Math.max(now, this.chatted.get(client.sessionId) ?? 0) + CHAT_MS;
      if (until - now > CHAT_MS * CHAT_BURST) { client.send("chatRefused", "One sip at a time! Wait a moment"); return; }
      this.chatted.set(client.sessionId, until);
      guest.typing = false;
      this.broadcast("chat", { id: client.sessionId, text });
    },
    typing: (client: Client, on: any) => {
      const guest = this.state.guests.get(client.sessionId);
      if (guest) { guest.typing = on === true; }
    },
    stand: (client: Client) => this.enqueue(() => this.stand(client.sessionId)),
  };

  onCreate() {
    this.setTimestep((ms) => this.walk(ms / 1000), 50);
    this.clock.setInterval(() => this.watchTables(), 250);
    this.clock.setInterval(() => this.drawPreviews(), PREVIEW_MS);
  }

  onJoin(client: Client, options: any) {
    const taken = new Set([...this.state.guests.values()].map((g) => g.name));
    const free = GUEST_NAMES.filter((name) => !taken.has(name));
    const guest = new GuestState({
      name: free.includes(options?.name) ? options.name : pick(free), x: Math.random() - 0.5, z: 0.4 + Math.random() * 2.4,
    });
    this.walkers.set(client.sessionId, { x: guest.x, z: guest.z, dx: 0, dz: 0, goal: null });
    if (typeof options?.match === "string") { this.returnToTable(guest, options.match, taken); }
    this.state.guests.set(client.sessionId, guest);
  }

  onDrop(client: Client, code?: number) {
    const walker = this.walkers.get(client.sessionId);
    if (walker) { Object.assign(walker, { dx: 0, dz: 0, goal: null }); }
    const guest = this.state.guests.get(client.sessionId);
    if (guest) { guest.typing = false; }
    if (code !== PAGE_GONE) { this.allowReconnection(client, RECONNECT_SECONDS).catch(() => {}); }
  }

  onLeave(client: Client) {
    this.walkers.delete(client.sessionId);
    this.chatted.delete(client.sessionId);
    this.state.guests.delete(client.sessionId);
  }

  private enqueue(job: () => void | Promise<void>) {
    this.queue = this.queue.then(job).catch((e) => console.error(e));
  }

  private walk(dt: number) {
    for (const [id, walker] of this.walkers) {
      const guest = this.state.guests.get(id);
      if (!guest || guest.table !== -1 || guest.away) { continue; }
      step(walker, dt);
      guest.x = walker.x;
      guest.z = walker.z;
    }
  }

  private match(table: number) {
    return matchMaker.getLocalRoomById(this.matches[table]) as unknown as CafeRoom | undefined;
  }

  private sitters(table: number) {
    return [...this.state.guests.values()].filter((g) => g.table === table);
  }

  private takeChair(guest: GuestState, table: number) {
    guest.chair = this.sitters(table).some((g) => g.chair === 0) ? 1 : 0;
    guest.table = table;
    Object.assign(guest, chairSpot(table, guest.chair));
  }

  private async seat(guest: GuestState, wanted: number | null, planets: unknown) {
    this.watchTables();
    const find = (status: string) => this.state.tables.findIndex((t, i) => t.status === status && this.sitters(i).length < 2);
    let table = wanted ?? find("waiting");
    if (table === -1) { table = find("free"); }
    const options = { planets, name: guest.name };
    if (table === -1) {
      guest.away = true;
      return matchMaker.joinOrCreate("cafe", options);
    }
    if (!this.match(table)) { this.matches[table] = (await matchMaker.createRoom("cafe", {})).roomId; }
    const reservation = await matchMaker.joinById(this.matches[table], options);
    this.takeChair(guest, table);
    this.watchTables();
    return reservation;
  }

  /** Matches are locked once they start, so only the floor can let someone in to watch. */
  private async watch(table: unknown) {
    const match = Number.isInteger(table) && this.match(table as number);
    if (!match || !match.match) { throw new Error("no match there"); }
    const [listing] = await matchMaker.query({ roomId: match.roomId });
    return matchMaker.reserveSeatFor(listing, { spectate: true });
  }

  /** Which chair a player of the match sits on. A bot has the one that's left. */
  private chairOf(table: number, seat: number): number {
    const { sides } = this.match(table).state;
    const sitters = this.sitters(table);
    const chair = (s: number) => sitters.find((g) => g.name === sides[s].name)?.chair;
    return chair(seat) ?? 1 - (chair(1 - seat) ?? 1 - seat);
  }

  private drawPreviews() {
    this.state.tables.forEach((table, i) => {
      const match = this.match(i)?.match;
      if (match) { table.preview = writePreview(match, (seat) => this.chairOf(i, seat)); }
    });
  }

  /** Someone reloaded the page during a match: puts them back on their chair, under the name they play with. */
  private returnToTable(guest: GuestState, roomId: string, taken: Set<string>) {
    const match = matchMaker.getLocalRoomById(roomId) as unknown as CafeRoom | undefined;
    const side = match?.roomName === "cafe" && match.state.sides.find((s) => s.name && !s.bot && !taken.has(s.name));
    if (!side) { return; }
    guest.name = side.name;
    let table = this.matches.indexOf(roomId);
    if (table === -1) { table = this.state.tables.findIndex((_, i) => !this.match(i) && this.sitters(i).length === 0); }
    if (table === -1 || this.sitters(table).length > 1) { guest.away = true; return; }
    this.matches[table] = roomId;
    this.takeChair(guest, table);
  }

  private stand(sessionId: string) {
    const guest = this.state.guests.get(sessionId);
    const walker = this.walkers.get(sessionId);
    if (!guest || !walker) { return; }
    if (guest.table !== -1) {
      Object.assign(walker, clearSpot(chairSpot(guest.table, guest.chair)), { dx: 0, dz: 0, goal: null });
    }
    guest.table = -1;
    guest.away = false;
    guest.x = walker.x;
    guest.z = walker.z;
  }

  /** Shows what goes on at each table to everyone on the floor. */
  private watchTables() {
    this.state.tables.forEach((table, i) => {
      const match = this.match(i);
      if (!match) {
        this.matches[i] = "";
        Object.assign(table, { status: "free", bot: false, text: "", turn: -1, preview: "" });
        return;
      }
      const { phase, sides } = match.state;
      const [a, b] = sides;
      const waiting = phase === "waiting";
      table.status = waiting && !match.locked ? "waiting" : "playing";
      table.bot = !waiting && (a.bot || b.bot);
      table.turn = match.match && phase !== "finisher" && phase !== "over" ? this.chairOf(i, activeSeat(match.match)) : -1;
      table.text = waiting ? "Waiting for an opponent" : `${a.name} ${a.score} : ${b.score} ${b.name}`;
    });
  }
}
