import { CARDS, KEYWORDS, type Keyword, type PlanetId, type Trigger } from "./cards.js";
import { GROW_MAX, HOLD_CAP, LAST_ROUND, LOOK_CARDS, MOONS, MOON_SLOTS, OPENING_HAND, PLANET_PILE, WIN_SCORE } from "./constants.js";

export type Seat = 0 | 1;
/** Where a monster stands: its owner's dock, or a moon's index (0 is the left one). */
export const DOCK = -1;

export interface HandCard { id: number; card: string; }

export interface Monster {
  id: number;
  owner: number;
  card: string;
  zone: number;
  /** Arrival order: the lowest takes damage first. */
  order: number;
  bonus: number;
  grown: number;
  gear: string;
  damage: number;
  /** Just played, so it can't move yet. */
  tired: boolean;
  /** Moves made this turn. */
  used: number;
  /** Can't move until its owner's turn ends. */
  hushed: boolean;
}

export interface Side {
  planets: PlanetId[];
  deck: string[];
  hand: HandCard[];
  /** Cards taken off the deck to pick one from, top first. Only their owner may see them. */
  looking: HandCard[];
  flipped: number;
  energy: number;
  score: number;
}

export interface Moon {
  /** Seat that holds it, or -1. */
  holder: number;
  /** Who held it when this turn began: retaking that one gives no point. */
  heldAtStart: number;
  /** Bit per seat with Long Shadow here. */
  shadow: number;
}

export interface Match {
  round: number;
  turn: number;
  first: number;
  /** Tied on points and on moon Power after the last round: the next capture wins. */
  sudden: boolean;
  winner: number;
  /** Moon that gave the winning capture, or -1. */
  winMoon: number;
  sides: Side[];
  moons: Moon[];
  monsters: Monster[];
  nextId: number;
}

export type Action =
  | { type: "play"; card: number; monster?: number; moon?: number }
  | { type: "move"; monster: number; to: number }
  | { type: "pick"; card: number };

/** Things that happened, for the client to show. The state already has the results. */
export type GameEvent =
  | { type: "play"; seat: number; card: string; monster?: number; moon?: number }
  | { type: "trigger"; monster: number; trigger: Trigger }
  | { type: "damage"; monster: number; amount: number }
  | { type: "clash"; moon: number }
  | { type: "capture"; seat: number; moon: number }
  | { type: "hold"; seat: number; moon: number };

export const other = (seat: number) => 1 - seat;

function draw(match: Match, seat: number): boolean {
  const side = match.sides[seat];
  const card = side.deck.pop();
  if (!card) { return false; }
  side.hand.push({ id: match.nextId++, card });
  return true;
}

/** Decks come in already shuffled: this file has no randomness. The last card is the top. */
export function createMatch(planets: PlanetId[][], decks: string[][], first: number): Match {
  const match: Match = {
    round: 1, turn: first, first, sudden: false, winner: -1, winMoon: -1, nextId: 1, monsters: [],
    sides: decks.map((deck, seat) => ({
      planets: planets[seat], deck: [...deck], hand: [] as HandCard[], looking: [] as HandCard[], energy: 0, score: 0,
      flipped: seat === first ? 0 : 1,
    })),
    moons: Array.from({ length: MOONS }, () => ({ holder: -1, heldAtStart: -1, shadow: 0 })),
  };
  for (const seat of [0, 1]) {
    for (let i = 0; i < OPENING_HAND; i++) { draw(match, seat); }
  }
  return match;
}

export const hasKeyword = (m: Monster, keyword: Keyword) =>
  CARDS[m.card].keyword === keyword || (m.gear !== "" && CARDS[m.gear].keyword === keyword);

export function powerOf(match: Match, m: Monster): number {
  let power = CARDS[m.card].power + m.bonus + m.grown;
  if (m.gear) { power += CARDS[m.gear].power; }
  if (m.zone !== DOCK) {
    if (match.turn !== m.owner && hasKeyword(m, "shell")) { power += 2; }
    if (match.moons[m.zone].shadow & (1 << m.owner)) { power += 2; }
  }
  return power;
}

export function movesLeft(m: Monster): number {
  if (m.tired || m.hushed) { return 0; }
  return Math.max(0, (hasKeyword(m, "drift") ? 2 : 1) - m.used);
}

export const at = (match: Match, zone: number, seat: number) =>
  match.monsters.filter((m) => m.zone === zone && m.owner === seat).sort((a, b) => a.order - b.order);

export const totalPower = (match: Match, moon: number, seat: number) =>
  at(match, moon, seat).reduce((sum, m) => sum + powerOf(match, m), 0);

export const isContested = (match: Match, moon: number) =>
  at(match, moon, 0).length > 0 && at(match, moon, 1).length > 0;

/** Why this action isn't allowed, in words for the player, or null when it is. */
export function whyNot(match: Match, seat: number, action: Action): string | null {
  if (match.winner !== -1) { return "The match is over"; }
  if (match.turn !== seat) { return "Wait for your turn"; }

  const side = match.sides[seat];
  if (action.type === "pick") {
    return side.looking.some((c) => c.id === action.card) ? null : "That isn't one of the cards";
  }
  if (side.looking.length > 0) { return "Pick a card to keep first"; }

  if (action.type === "move") {
    const m = match.monsters.find((m) => m.id === action.monster);
    if (!m || m.owner !== seat) { return "That isn't your monster"; }
    if (action.to !== DOCK && !match.moons[action.to]) { return "Drop it on a moon"; }
    if (m.hushed) { return "Hushed: it can't move this turn"; }
    if (m.tired) { return "It just arrived. It can move next turn"; }
    if (movesLeft(m) === 0) { return "It already moved this turn"; }
    if (m.zone === action.to) { return "It's already there"; }
    if (m.zone !== DOCK && action.to !== DOCK) { return "Monsters go back to the dock before changing moons"; }
    if (action.to !== DOCK && at(match, action.to, seat).length >= MOON_SLOTS) { return "That moon is full"; }
    return null;
  }

  const held = side.hand.find((c) => c.id === action.card);
  const card = held && CARDS[held.card];
  if (!card) { return "That card isn't in your hand"; }
  if (card.cost > side.energy) { return `Not enough energy: it costs ${card.cost}`; }

  if (card.aim === "moon") {
    if (!match.moons[action.moon]) { return "Drop it on a moon"; }
    const target = card.planet === "nocthra" ? seat : other(seat);
    if (at(match, action.moon, target).length === 0) {
      return target === seat ? "You have no monsters there" : "There are no enemies there";
    }
  } else if (card.aim !== "table") {
    const m = match.monsters.find((m) => m.id === action.monster);
    const mine = card.aim === "ally";
    if (!m || (m.owner === seat) !== mine) { return mine ? "Drop it on one of your monsters" : "Drop it on an enemy monster"; }
    if (card.aim === "enemyOnMoon" && m.zone === DOCK) { return "Pick an enemy on a moon"; }
    if (card.type === "gear" && m.gear) { return "It already wears Gear"; }
    if (card.id === "nocthra-t2" && m.hushed) { return "It's already hushed"; }
  } else if (card.id === "mosshara-t3" && side.flipped >= PLANET_PILE) {
    return "All your planets are already flipped";
  } else if (card.id === "cafe-t1" && side.deck.length === 0) {
    return "Your deck is empty";
  }
  return null;
}

/** Returns false when there was nothing to do, so players aren't told about it. */
type MonsterEffect = (match: Match, self: Monster, events: GameEvent[]) => boolean;

/** What monsters do when their card's trigger fires. */
const MONSTER_EFFECTS: Record<string, MonsterEffect> = {
  "cindra-m4": (match, self, events) => {
    const [first] = at(match, self.zone, other(self.owner));
    if (!first) { return false; }
    hit(first, 2, events);
    return true;
  },
  "vitrix-m4": (match, self) => draw(match, self.owner),
  "mosshara-m4": (_match, self) => { self.bonus++; return true; },
  "nocthra-m4": (match, self) => draw(match, self.owner),
};

/** Drift and Shell last, so `movesLeft` and `powerOf` handle them. */
const KEYWORD_EFFECTS: Partial<Record<Keyword, MonsterEffect>> = {
  rush: (_match, self) => { self.tired = false; return true; },
  grow: (_match, self) => {
    if (self.grown >= GROW_MAX) { return false; }
    self.grown++;
    return true;
  },
};

function hit(m: Monster, amount: number, events: GameEvent[]) {
  m.damage += amount;
  events.push({ type: "damage", monster: m.id, amount });
}

/** Runs everything a monster does at this moment: its card's own effect, and its keywords, from Gear too. */
function fire(match: Match, trigger: Trigger, self: Monster, events: GameEvent[]) {
  const effects: MonsterEffect[] = [];
  if (CARDS[self.card].trigger === trigger && MONSTER_EFFECTS[self.card]) { effects.push(MONSTER_EFFECTS[self.card]); }
  for (const [keyword, effect] of Object.entries(KEYWORD_EFFECTS) as [Keyword, MonsterEffect][]) {
    if (KEYWORDS[keyword].trigger === trigger && hasKeyword(self, keyword)) { effects.push(effect); }
  }
  const worked = effects.map((effect) => effect(match, self, events));
  if (worked.includes(true)) { events.push({ type: "trigger", monster: self.id, trigger }); }
}

/** Removes what died, and frees moons nobody of the holder's stands on. */
function cleanup(match: Match, events: GameEvent[]) {
  const dead = match.monsters.filter((m) => m.damage >= powerOf(match, m));
  match.monsters = match.monsters.filter((m) => !dead.includes(m));
  for (const m of dead) { fire(match, "destroyed", m, events); }
  match.moons.forEach((moon, i) => {
    if (moon.holder !== -1 && at(match, i, moon.holder).length === 0) { moon.holder = -1; }
  });
}

function sendTo(match: Match, m: Monster, zone: number) {
  m.zone = zone;
  m.order = match.nextId++;
}

/** Keeps one of the cards being looked at. The others go to the bottom of the deck. */
function pick(side: Side, id: number) {
  side.hand.push(side.looking.find((c) => c.id === id));
  for (const { id: other, card } of side.looking) {
    if (other !== id) { side.deck.unshift(card); }
  }
  side.looking = [];
}

/** What Tricks do when played. */
const TRICKS: Record<string, (match: Match, seat: number, target: Monster, moon: number, events: GameEvent[]) => void> = {
  "cindra-t2": (_match, _seat, target, _moon, events) => hit(target, 3, events),
  "cindra-t3": (match, seat, _target, moon, events) => {
    for (const m of at(match, moon, other(seat))) { hit(m, 2, events); }
  },
  "vitrix-t2": (match, _seat, target) => sendTo(match, target, DOCK),
  "vitrix-t3": (match, seat, target) => {
    const second = match.monsters
      .filter((m) => m.owner === seat && m !== target && !m.hushed && movesLeft(m) === 0)
      .sort((a, b) => powerOf(match, b) - powerOf(match, a))[0];
    for (const m of [target, second]) {
      if (m) { m.tired = false; m.used = 0; }
    }
  },
  "mosshara-t2": (_match, _seat, target) => { target.bonus += 2; },
  "mosshara-t3": (match, seat) => {
    match.sides[seat].flipped++;
    match.sides[seat].energy++;
  },
  "nocthra-t2": (_match, _seat, target) => { target.hushed = true; },
  "cafe-t1": (match, seat) => {
    const { deck, looking } = match.sides[seat];
    while (looking.length < LOOK_CARDS && deck.length > 0) { looking.push({ id: match.nextId++, card: deck.pop() }); }
  },
  "nocthra-t3": (match, seat, _target, moon) => { match.moons[moon].shadow |= 1 << seat; },
};

/** Applies an action that `whyNot` allows. */
export function act(match: Match, seat: number, action: Action): GameEvent[] {
  const events: GameEvent[] = [];
  if (action.type === "pick") {
    pick(match.sides[seat], action.card);
    return events;
  }
  const target = match.monsters.find((m) => m.id === action.monster);
  if (action.type === "move") {
    target.used++;
    sendTo(match, target, action.to);
  } else {
    const side = match.sides[seat];
    const index = side.hand.findIndex((c) => c.id === action.card);
    const [{ card: id }] = side.hand.splice(index, 1);
    const card = CARDS[id];
    side.energy -= card.cost;
    if (card.type === "monster") {
      const monsterId = match.nextId++;
      const monster: Monster = {
        id: monsterId, owner: seat, card: id, zone: DOCK, order: monsterId, bonus: 0, grown: 0, gear: "",
        damage: 0, tired: true, used: 0, hushed: false,
      };
      match.monsters.push(monster);
      events.push({ type: "play", seat, card: id, monster: monsterId });
      fire(match, "played", monster, events);
    } else {
      events.push({ type: "play", seat, card: id, monster: target?.id, moon: action.moon });
      if (card.type === "gear") {
        target.gear = id;
        if (KEYWORDS[card.keyword].trigger === "played") { fire(match, "played", target, events); }
      } else {
        TRICKS[id](match, seat, target, action.moon, events);
      }
    }
  }
  cleanup(match, events);
  return events;
}

function takeHits(match: Match, monsters: Monster[], total: number, events: GameEvent[]) {
  for (const m of monsters) {
    if (total <= 0) { break; }
    const amount = Math.min(total, powerOf(match, m) - m.damage);
    hit(m, amount, events);
    total -= amount;
  }
}

/** "When attacking", before the clash. It can destroy the last defender, and then there is no clash. */
export function attack(match: Match, moon: number): GameEvent[] {
  const events: GameEvent[] = [];
  for (const m of at(match, moon, match.turn)) {
    fire(match, "attacking", m, events);
    cleanup(match, events);
  }
  return events;
}

/**
 * Resolves one contested moon. Power is both the damage a monster deals and what it takes to destroy it,
 * so the side with less in total is always wiped out, and equal sides both are.
 */
export function clash(match: Match, moon: number): GameEvent[] {
  const events: GameEvent[] = [];
  const attackers = at(match, moon, match.turn);
  const defenders = at(match, moon, other(match.turn));
  const offense = totalPower(match, moon, match.turn);
  const defense = totalPower(match, moon, other(match.turn));
  takeHits(match, defenders, offense, events);
  takeHits(match, attackers, defense, events);
  cleanup(match, events);
  return events;
}

/** After the clashes: captures, healing, and the win. */
export function finishTurn(match: Match): GameEvent[] {
  const events: GameEvent[] = [];
  const seat = match.turn;
  const side = match.sides[seat];
  if (side.looking.length > 0) { pick(side, side.looking[0].id); } // time ran out before they picked
  match.moons.forEach((moon, i) => {
    if (match.winner !== -1 || at(match, i, seat).length === 0) { return; }
    moon.holder = seat;
    if (moon.heldAtStart === seat) { return; }
    side.score++;
    events.push({ type: "capture", seat, moon: i });
    for (const m of at(match, i, seat)) { fire(match, "capturing", m, events); }
    if (side.score >= WIN_SCORE || match.sudden) {
      match.winner = seat;
      match.winMoon = i;
    }
  });
  for (const m of match.monsters) {
    m.damage = 0;
    if (m.owner === seat) { m.hushed = false; }
  }
  if (match.winner === -1 && match.round >= LAST_ROUND && seat !== match.first) {
    // A 7-7 standoff with a moon each is safe for both to sit on forever, so Power on the moons breaks ties.
    const strength = (s: number) => match.moons.reduce((sum, _, i) => sum + totalPower(match, i, s), 0);
    const lead = match.sides[0].score - match.sides[1].score || strength(0) - strength(1);
    if (lead === 0) { match.sudden = true; } else { match.winner = lead > 0 ? 0 : 1; }
  }
  if (match.winner === -1) {
    match.turn = other(seat);
    if (match.turn === match.first) { match.round++; }
  }
  return events;
}

export function startTurn(match: Match): GameEvent[] {
  const events: GameEvent[] = [];
  const seat = match.turn;
  const side = match.sides[seat];
  match.moons.forEach((moon, i) => {
    moon.heldAtStart = moon.holder;
    moon.shadow &= ~(1 << seat);
    if (moon.holder === seat && side.score < HOLD_CAP && !match.sudden) {
      side.score++;
      events.push({ type: "hold", seat, moon: i });
    }
  });
  side.flipped = Math.min(PLANET_PILE, side.flipped + 1);
  side.energy = side.flipped;
  for (const m of match.monsters) {
    if (m.owner !== seat) { continue; }
    m.tired = false;
    m.used = 0;
    fire(match, "turnStart", m, events);
  }
  draw(match, seat);
  return events;
}

/** The whole end of a turn at once. The room runs the same steps with pauses in between. */
export function endTurn(match: Match) {
  for (let moon = 0; moon < MOONS; moon++) {
    if (!isContested(match, moon)) { continue; }
    attack(match, moon);
    clash(match, moon);
  }
  finishTurn(match);
}
