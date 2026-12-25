import { CARDS } from "./cards.js";
import { HOLD_CAP } from "./constants.js";
import type { Hint } from "./lesson.js";
import {
  DOCK, activeSeat, at, createMatch, movesLeft, powerOf, totalPower, whyNot, type Action, type Match, type Monster,
} from "./rules.js";

/**
 * The lessons at the advanced table: five situations from the end of a match, each won by one good idea within a turn or two.
 * Whatever the player tries is allowed. `hint` says what comes next, or that it can't work any more; then the turn is ended, and
 * the same situation is set up again. The player is always on seat 0 and begins, Barista Bot sits on seat 1.
 */
export interface Tactic {
  name: string;
  /** What to remember, once it's won. */
  learned: string;
  /** What went wrong, most likely, when it wasn't. */
  missed: string;
  /** How many turns the player has. */
  turns: number;
  create(nextId?: number): Match;
  /** What the bot does, or null to end its turn or to pass. */
  bot(match: Match): Action | null;
  /** The next step, from what the player may see. `lost` when this try can't be won any more. */
  hint(match: Match): TacticHint | null;
}
export interface TacticHint extends Hint { lost?: true; }

const ME = 0, BOT = 1;

type Piece = [card: string, owner: number, zone: number, more?: Partial<Monster>];
interface Situation { scores: [number, number]; energy: [mine: number, theirs: number]; hands: [string[], string[]]; pieces: Piece[]; }
/** Drawn along the way: too expensive to get in the way, for as long as these lessons are. */
const DRAWS = ["cafe-m6", "cafe-m5", "cafe-m6", "cafe-m5"];

/** Sets the table as it is right before the player's turn begins. Whoever stands on a moon holds it. */
function situation({ scores, energy, hands, pieces }: Situation, nextId?: number): Match {
  const match = createMatch([["cindra", "vitrix"], ["nocthra", "cindra"]], [[], []], ME, undefined, undefined, nextId);
  match.sides.forEach((side, seat) => {
    side.score = scores[seat];
    side.deck = [...DRAWS];
    side.hand = hands[seat].map((card) => ({ id: match.nextId++, card }));
    // two more flip as the turn begins
    side.pile = side.pile.slice(side.pile.length - (12 - energy[seat] + 2));
  });
  for (const [card, owner, zone, more] of pieces) {
    match.monsters.push({
      id: match.nextId, owner, card, zone, order: match.nextId, bonus: 0, grown: 0, surge: 0, shielded: false, armor: 0, dazed: false,
      fate: 0, gear: "", damage: 0, tired: false, used: 0, pinned: false, acts: 0, gearActs: 0, ...more,
    });
    match.nextId++;
    if (zone !== DOCK) { Object.assign(match.moons[zone], { holder: owner, heldAtStart: owner }); }
  }
  return match;
}

// ---------------------------------------------------------------- reading the table

const nameOf = (card: string) => CARDS[card].name;
const mine = (match: Match, card: string) => match.monsters.find((m) => m.owner === ME && m.card === card);
const allowed = (match: Match, action: Action | null): action is Action => action !== null && whyNot(match, ME, action) === null;
const played = (match: Match, card: string, aim: { monster?: number } = {}): Action | null => {
  const held = match.sides[ME].hand.find((c) => c.card === card);
  return held ? { type: "play", card: held.id, ...aim } : null;
};
const move = (m: Monster, to: number): Action => ({ type: "move", monster: m.id, to });
const canGo = (match: Match, m: Monster | undefined, to: number) => !!m && allowed(match, move(m, to));
const guarded = (match: Match, moon: number) => at(match, moon, BOT).length > 0;
/** The moon I'd capture by ending my turn now, or undefined. */
const captured = (match: Match) => match.moons.findIndex((moon, i) => moon.heldAtStart !== ME && at(match, i, ME).length > 0 && !guarded(match, i)) !== -1;
/** What it can still take. */
const left = (match: Match, m: Monster) => powerOf(match, m) - m.damage;

const LOST: TacticHint = { action: "end", lost: true, text: "That way it can't be won any more. Never mind! End your turn, and I'll set the table up again." };
const LOST_FIGHT: TacticHint = { action: "end", lost: true, text: "This fight goes wrong. Never mind! Pass, and I'll set the table up again." };
const WAIT = "Pass once more, so that your Trick happens.";
const FINISH = `The moon is yours. End your turn there: that capture is the last point!`;
const lost = (match: Match) => (match.showdown ? LOST_FIGHT : LOST);

// ---------------------------------------------------------------- the lessons

const GUST = "vitrix-t2", HERON = "vitrix-heron";
const push: Tactic = {
  name: "Don't fight what you can move",
  learned: "A monster sent home defends nothing. A cheap Trick did what no attack of yours could.",
  missed: "Those guards win every fight. But they can only defend a moon while they stand on it.",
  turns: 1,
  create: (nextId) => situation({
    scores: [7, 6], energy: [4, 6], hands: [[GUST], ["cafe-m5", "cafe-m3"]],
    pieces: [[HERON, ME, DOCK], ["cindra-m6", BOT, 0], ["cafe-m6", BOT, 1]],
  }, nextId),
  bot: () => null,
  hint(match) {
    const { showdown } = match, heron = mine(match, HERON);
    if (showdown?.chain.length) { return { action: "end", text: WAIT }; }
    if (!heron) { return lost(match); }
    if (captured(match)) { return { action: "end", text: FINISH }; }
    const [guard] = at(match, showdown?.moon ?? 0, BOT);
    const gust = guard ? played(match, GUST, { monster: guard.id }) : null;
    if (!showdown) {
      const free = [0, 1].find((moon) => !guarded(match, moon));
      if (free !== undefined) { return canGo(match, heron, free) ? { action: move(heron, free), text: `Nobody's home! Now drag ${nameOf(HERON)} onto the free moon.` } : LOST; }
      if (!canGo(match, heron, 0)) { return LOST; }
    }
    if (!allowed(match, gust)) { return lost(match); }
    return { action: gust, text: showdown
      ? `You can't win this with ${totalPower(match, showdown.moon, ME)} Power. But ${nameOf(GUST)} works in a showdown too: drop it on ${nameOf(guard.card)}.`
      : `You need one capture, and my guards have ${powerOf(match, guard)} and ${totalPower(match, 1, BOT)} Power. So don't fight: drop ${nameOf(GUST)} on ${nameOf(guard.card)}.` };
  },
};

const RAIN = "cindra-rain", FLARE = "cindra-t2", CHICK = "cindra-m1";
const shield: Tactic = {
  name: "Small hit first",
  learned: "A Shield blocks one hit, however large. Spend your smallest on it, and keep the big one for the monster.",
  missed: "The Shield took your best hit. Its wearer doesn't care which one that is, but you should.",
  turns: 1,
  create: (nextId) => situation({
    scores: [7, 6], energy: [8, 6], hands: [[FLARE, RAIN], ["cafe-m5"]],
    pieces: [[CHICK, ME, DOCK], ["cafe-scout", BOT, 0, { gear: "vitrix-helm", shielded: true }], ["cafe-m6", BOT, 1]],
  }, nextId),
  bot: () => null,
  hint(match) {
    const { showdown } = match, chick = mine(match, CHICK), [guard] = at(match, 0, BOT);
    if (showdown?.chain.length) { return { action: "end", text: WAIT }; }
    if (!chick || (showdown && showdown.moon !== 0)) { return lost(match); }
    if (captured(match)) { return { action: "end", text: FINISH }; }
    // the little one can also be there already, in the middle of a showdown
    if (chick.zone !== 0 && !canGo(match, chick, 0)) { return lost(match); }
    if (!guard) { return { action: move(chick, 0), text: `The way is free. ${nameOf(CHICK)} is small, but big enough for an empty moon: drag it there.` }; }
    const rain = played(match, RAIN), flare = played(match, FLARE, { monster: guard.id });
    if (guard.shielded) {
      const both = CARDS[RAIN].cost + CARDS[FLARE].cost;
      if (!allowed(match, rain) || !allowed(match, flare) || match.sides[ME].energy < both || powerOf(match, guard) > 3) { return lost(match); }
      return { action: rain, text: `My ${nameOf(guard.card)} wears a ${nameOf(guard.gear)}: its Shield blocks the next hit, all of it. Waste a small one on that. Play ${nameOf(RAIN)} for 1 damage.` };
    }
    if (left(match, guard) > 3 || !allowed(match, flare)) { return lost(match); }
    return { action: flare, text: `The Shield is gone, and ${left(match, guard)} Power is left. That's exactly what ${nameOf(FLARE)} deals: drop it on ${nameOf(guard.card)}.` };
  },
};

const SLIP = "vitrix-slip", JELLY = "vitrix-m4", SCOUT = "cafe-scout";
const twice: Tactic = {
  name: "One monster, two moons",
  learned: "Ready lets your strongest monster attack again. Let it clear the moons, and small ones hold what it leaves behind.",
  missed: "Two points in one turn take both moons. Only your strongest can clear them, so it has to attack twice.",
  turns: 1,
  create: (nextId) => situation({
    scores: [6, 7], energy: [4, 6], hands: [[SLIP], ["cafe-m5", "cafe-m6"]],
    pieces: [[JELLY, ME, DOCK], [CHICK, ME, DOCK], [SCOUT, BOT, 0], [SCOUT, BOT, 1]],
  }, nextId),
  bot: () => null,
  hint(match) {
    const { showdown } = match, jelly = mine(match, JELLY), chick = mine(match, CHICK), slip = jelly ? played(match, SLIP, { monster: jelly.id }) : null;
    if (showdown?.chain.length) { return { action: "end", text: WAIT }; }
    if (!jelly || !chick) { return lost(match); }
    const guards = [0, 1].filter((moon) => guarded(match, moon));
    const canSlip = allowed(match, slip);
    if (showdown) {
      const [first] = at(match, showdown.moon, ME), power = totalPower(match, showdown.moon, ME), theirs = totalPower(match, showdown.moon, BOT);
      const again = guards.length < 2 || canSlip;
      if (first !== jelly || left(match, jelly) <= theirs || !again || (chick.zone === showdown.moon && guards.length < 2)) { return LOST_FIGHT; }
      return { action: "end", text: `${power} Power against ${theirs}: pass, and that moon is clear.` };
    }
    /** Whether the small one stands on this moon, or can still go there. */
    const holds = (moon: number) => chick.zone === moon || canGo(match, chick, moon);
    if (guards.length === 2) {
      const to = [0, 1].find((moon) => holds(moon)) ?? 0;
      const [guard] = at(match, to, BOT);
      if (!canSlip || !canGo(match, jelly, to) || !holds(to) || left(match, jelly) <= 2 * powerOf(match, guard)) { return LOST; }
      return { action: move(jelly, to), text: `6 points: you need both moons, this turn! ${nameOf(CHICK)} is too weak to clear one. Start with ${nameOf(JELLY)}: drag it onto the ${to ? "right" : "left"} moon.` };
    }
    if (guards.length === 1) {
      const [next] = guards, free = 1 - next, [guard] = at(match, next, BOT);
      if (!holds(free) || left(match, jelly) <= powerOf(match, guard)) { return LOST; }
      if (canGo(match, jelly, next)) { return { action: move(jelly, next), text: `${nameOf(JELLY)} is rested, as if it had never moved. Send it onto the other moon!` }; }
      if (canSlip) { return { action: slip, text: `One down. ${nameOf(JELLY)} has moved, but ${nameOf(SLIP)} brings it home and makes it Ready. Drop it on ${nameOf(JELLY)}.` }; }
      return LOST;
    }
    const empty = [0, 1].find((moon) => at(match, moon, ME).length === 0);
    if (empty === undefined) { return { action: "end", text: "Both moons are yours! End your turn and count: 7, 8." }; }
    const last = [chick, jelly].find((m) => canGo(match, m, empty) && at(match, 1 - empty, ME).some((other) => other !== m));
    return last ? { action: move(last, empty), text: `All clear. Now ${nameOf(last.card)} is strong enough: drag it onto the empty moon.` } : LOST;
  },
};

const COLOSSUS = "cafe-m6", BOAR = "cindra-boar";
const stepBack: Tactic = {
  name: "Step back to win",
  learned: `Holding never brings point ${HOLD_CAP + 1}. Leave the moon that your strongest monster can take back from anyone.`,
  missed: "The last point has to be a capture, so you have to give one moon away first. Give away the one you can take back.",
  turns: 2,
  create: (nextId) => situation({
    scores: [7, 5], energy: [5, 6], hands: [[], ["cafe-m6"]],
    pieces: [[HERON, ME, 0], [COLOSSUS, ME, 1], [BOAR, BOT, DOCK]],
  }, nextId),
  /** It takes any moon that's empty. */
  bot(match) {
    if (match.showdown) { return null; }
    const boar = match.monsters.find((m) => m.owner === BOT && m.card === BOAR && m.zone === DOCK);
    const free = [1, 0].find((moon) => at(match, moon, ME).length + at(match, moon, BOT).length === 0);
    return boar && free !== undefined && movesLeft(boar) > 0 ? move(boar, free) : null;
  },
  hint(match) {
    if (activeSeat(match) === BOT) { return match.showdown ? null : { action: null, text: "An empty moon? Don't mind if I do!" }; }
    const { showdown } = match, big = mine(match, COLOSSUS);
    if (!big) { return lost(match); }
    if (showdown) {
      const power = totalPower(match, showdown.moon, ME), theirs = totalPower(match, showdown.moon, BOT);
      if (power > theirs && match.moons[showdown.moon].heldAtStart !== ME) { return { action: "end", text: `${power} Power against ${theirs}. It never had a chance: pass!` }; }
      const second = match.round > 1 && big.zone === DOCK && movesLeft(big) > 0 && match.moons[showdown.moon].heldAtStart !== ME && powerOf(match, big) > theirs;
      return second ? { action: "end", text: `${power} Power against ${theirs}: this one is lost. But ${nameOf(COLOSSUS)} is still rested. Pass, and send it in next.` } : LOST_FIGHT;
    }
    if (match.round === 1) {
      if (big.zone === DOCK) { return { action: "end", text: "It only counts as a capture if the moon wasn't yours as the turn began. So end this one, and wait." }; }
      return canGo(match, big, DOCK) ? { action: move(big, DOCK), text: `${HOLD_CAP} points and both moons, but holding can't bring the last one: it has to be a capture. So give one moon away! Drag ${nameOf(COLOSSUS)} home.` } : LOST;
    }
    if (captured(match)) { return { action: "end", text: FINISH }; }
    const goal = [1, 0].find((moon) => match.moons[moon].heldAtStart !== ME && canGo(match, big, moon) && powerOf(match, big) > totalPower(match, moon, BOT));
    if (goal === undefined) { return LOST; }
    const [guest] = at(match, goal, BOT);
    return { action: move(big, goal), text: guest ? `I took it, and that's what you wanted. ${nameOf(guest.card)} has ${powerOf(match, guest)} Power, you have ${powerOf(match, big)}: drag ${nameOf(COLOSSUS)} back onto that moon.` : `It's still free. Drag ${nameOf(COLOSSUS)} back.` };
  },
};

const WRAP = "vitrix-wrap", HOUND = "cafe-m3";
const answer: Tactic = {
  name: "Answer on their turn",
  learned: "Energy you keep works on their turn too. And of all Tricks that wait, the newest happens first.",
  missed: "A few energy kept for their turn would have saved the moon. Spending everything is what they hope for.",
  turns: 2,
  create: (nextId) => situation({
    scores: [7, 7], energy: [9, 7], hands: [[WRAP, COLOSSUS], [FLARE, "cafe-m6"]],
    pieces: [[HERON, ME, 0], [JELLY, ME, DOCK, { pinned: true }], [HOUND, BOT, 1], [CHICK, BOT, DOCK]],
  }, nextId),
  /** It attacks with its little one, and shoots. */
  bot(match) {
    const chick = match.monsters.find((m) => m.owner === BOT && m.card === CHICK), [guard] = at(match, 0, ME).sort((a, b) => powerOf(match, b) - powerOf(match, a));
    if (!match.showdown) { return chick?.zone === DOCK && movesLeft(chick) > 0 && at(match, 0, BOT).length === 0 ? move(chick, 0) : null; }
    const flare = match.sides[BOT].hand.find(({ card }) => card === FLARE);
    const shot: Action | null = flare && guard && match.turn === BOT ? { type: "play", card: flare.id, monster: guard.id } : null;
    return shot && whyNot(match, BOT, shot) === null ? shot : null;
  },
  hint(match) {
    const { showdown, sides } = match, heron = mine(match, HERON), jelly = mine(match, JELLY);
    const theirs = match.turn === BOT;
    if (activeSeat(match) === BOT) { return theirs && !showdown ? { action: null, text: "My turn! I need just one capture, and I have a plan." } : null; }
    if (!jelly) { return lost(match); }
    if (!theirs && match.round > 1) {
      if (captured(match)) { return { action: "end", text: FINISH }; }
      if (showdown) { return totalPower(match, showdown.moon, ME) > totalPower(match, showdown.moon, BOT) ? { action: "end", text: "You're stronger. Pass, and it's over." } : LOST_FIGHT; }
      const [guard] = at(match, 1, BOT);
      if (!canGo(match, jelly, 1) || (guard && powerOf(match, jelly) <= powerOf(match, guard))) { return LOST; }
      return { action: move(jelly, 1), text: `Your moon held, and I've spent everything. Now ${nameOf(JELLY)} can move again: drag it onto my moon.` };
    }
    if (!heron || heron.zone !== 0) { return lost(match); }
    const wrap = played(match, WRAP, { monster: heron.id }), ready = heron.shielded || (wrap !== null && sides[ME].energy >= CARDS[WRAP].cost);
    if (!theirs) {
      if (showdown || !ready) { return lost(match); }
      return { action: "end", text: heron.shielded ? "A Shield ahead of time works too. End your turn, and let me come."
        : `${nameOf(JELLY)} is pinned, so you can't win yet, and I need one capture too. ${nameOf(COLOSSUS)} would cost all your energy. Keep 2 for ${nameOf(WRAP)}: just end your turn!` };
    }
    const top = showdown.chain.at(-1);
    if (top && !heron.shielded) {
      if (!allowed(match, wrap)) { return LOST_FIGHT; }
      return { action: wrap, text: `${nameOf(FLARE)} would destroy ${nameOf(HERON)}, but it's still waiting on the chain. The newest Trick happens first: answer with ${nameOf(WRAP)} on ${nameOf(HERON)}!` };
    }
    if (top) { return { action: "end", text: "Your Shield is up before the shot lands. Pass, and watch it bounce off." }; }
    const power = totalPower(match, 0, ME), attack = totalPower(match, 0, BOT);
    return power > attack ? { action: "end", text: `${power} Power against ${attack}. My plan is ruined: pass.` } : LOST_FIGHT;
  },
};

/** From the simplest to the one that needs the most patience. A profile remembers how far its player got: see `tactics` there. */
export const TACTICS: Tactic[] = [push, shield, twice, stepBack, answer];

/** What to do next in this lesson, or null to leave up what was said last: that's while the bot thinks in a showdown. */
export function tacticHint(tactic: Tactic, match: Match): TacticHint | null {
  return match.winner !== -1 || (match.showdown && (match.showdown.done || activeSeat(match) === BOT)) ? null : tactic.hint(match);
}
