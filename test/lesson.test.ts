import assert from "assert";
import type { LessonRoom } from "../src/rooms/LessonRoom.js";
import { loadProfile } from "../src/profiles.js";
import { savePlayer } from "../src/storage.js";
import { CARDS } from "../src/shared/cards.js";
import { LAST_ROUND } from "../src/shared/constants.js";
import { createLesson, lessonBot, lessonHint } from "../src/shared/lesson.js";
import { DOCK, act, activeSeat, clash, finishTurn, startTurn, whyNot, type Action, type Match } from "../src/shared/rules.js";
import { colyseus, until } from "./server.js";

/** Plays the lesson with whatever `choose` does on the player's moves. Returns what was said. */
function play(match: Match, choose: (hint: ReturnType<typeof lessonHint>) => Action | "end"): string[] {
  const said: string[] = [];
  startTurn(match);
  while (match.winner === -1) {
    if (match.showdown?.done) { clash(match, match.showdown.moon); continue; }
    const seat = activeSeat(match);
    const hint = lessonHint(match, 0);
    if (hint) { said.push(hint.text); }
    let action: Action | "end" | null;
    if (seat === 1) { action = lessonBot(match, 1); } else {
      assert.ok(hint?.action, "there's always a next step on your move");
      if (hint.action !== "end") { assert.strictEqual(whyNot(match, 0, hint.action), null, hint.text); }
      action = choose(hint);
    }
    if (action === "end" && match.showdown) { action = { type: "pass" }; }
    if (action === "end" || action === null) { finishTurn(match); if (match.winner === -1) { startTurn(match); } continue; }
    assert.strictEqual(whyNot(match, seat, action), null);
    act(match, seat, action);
  }
  return said;
}

describe("the lesson", () => {
  it("is won in three turns by doing what the bot says, and shows a capture, a held moon and a showdown", () => {
    const match = createLesson();
    const actions: string[] = [];
    const said = play(match, ({ action }) => {
      actions.push(action === "end" ? (match.showdown ? "pass" : "end") : action.type);
      return action;
    });
    assert.deepStrictEqual(actions, ["play", "end", "move", "play", "end", "move", "play", "pass", "end"]);
    assert.strictEqual(match.winner, 0);
    assert.strictEqual(match.round, 3);
    assert.ok(said.some((text) => text.includes("3 Power against 3")), "an even showdown, which the Trick decides");
    assert.ok(said.every((text) => text.length <= 135), "short enough for the panel");
  });

  it("copes with players who try things out: there's always a next step, and it still ends in a win", () => {
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let game = 0; game < 200; game++) {
      const match = createLesson();
      let wild = 12;
      play(match, ({ action }) => {
        if (wild-- <= 0 || random() < 0.4) { return action; }
        const { hand } = match.sides[0], zones = [DOCK, 0, 1];
        const all: Action[] = [
          ...hand.flatMap(({ id, card }): Action[] => CARDS[card].aim === "table" ? [{ type: "play", card: id }] : match.monsters.map((m) => ({ type: "play", card: id, monster: m.id }))),
          ...match.monsters.flatMap((m) => zones.map((to): Action => ({ type: "move", monster: m.id, to }))),
        ].filter((a) => whyNot(match, 0, a) === null);
        const pick = Math.floor(random() * (all.length + 1));
        return all[pick] ?? "end";
      });
      assert.strictEqual(match.winner, 0, `game ${game}`);
      assert.ok(match.round < LAST_ROUND, `game ${game} took ${match.round} rounds`);
    }
  });
});

describe("LessonRoom", () => {
  beforeEach(async () => { await colyseus.cleanup(); });

  it("seats a guest from the floor right away, without a clock, and ticks the first step when it's won", async () => {
    const lobby = await colyseus.sdk.joinOrCreate("lobby", { key: "a-new-guest-who-wants-to-learn" }) as any;
    let profile: any, seat: any;
    lobby.onMessage("profile", (data: any) => { profile = data; });
    lobby.onMessage("seat", (data: any) => { seat = data; });
    lobby.onMessage("*", () => {});
    lobby.send("learn", { ticket: 3 });
    await until("a seat is given", () => seat);
    assert.strictEqual(seat.ticket, 3);
    const joined = await colyseus.sdk.consumeSeatReservation<any>(seat.reservation);
    joined.onMessage("*", () => {});
    await until("the lesson shows", () => joined.state.phase === "playing" && joined.state.lesson);
    await until("everyone sees where the guest is", () => lobby.state.guests.get(lobby.sessionId).away);
    const room = colyseus.getRoomById(joined.roomId) as unknown as LessonRoom;
    room.pace = 0.02;
    const { seconds } = joined.state;
    await new Promise((resolve) => setTimeout(resolve, 1200));
    assert.strictEqual(joined.state.seconds, seconds, "nobody is in a hurry");

    // one step at a time, as the client does it
    for (let steps = 0; joined.state.phase !== "finisher" && steps < 30; steps++) {
      await until("it's the player's move", () => joined.state.phase === "finisher" || (room.state.phase === "playing" && activeSeat(room.match) === 0));
      if (room.match.winner !== -1) { break; }
      const { action } = lessonHint(room.match, 0);
      const before = JSON.stringify(room.match);
      if (action === "end" && !room.match.showdown) { joined.send("endTurn"); } else { joined.send("act", action === "end" ? { type: "pass" } : action); }
      await until("the step is made", () => JSON.stringify(room.match) !== before);
    }
    assert.strictEqual(room.match.winner, 0);
    lobby.send("profile");
    await until("it's one of the steps done", () => profile?.guide.done.includes("lesson"));
    assert.strictEqual(profile.coins, 200, "and pays nothing");
    joined.leave();
    lobby.send("stand");
    await until("the guest is back on the floor", () => !lobby.state.guests.get(lobby.sessionId).away);
  });

  it("can be left at any time, and the list of first steps put away", async () => {
    const lobby = await colyseus.sdk.joinOrCreate("lobby", { key: "a-guest-who-knows-it-all-already" }) as any;
    let profile: any, seat: any;
    lobby.onMessage("profile", (data: any) => { profile = data; });
    lobby.onMessage("seat", (data: any) => { seat = data; });
    lobby.onMessage("*", () => {});
    lobby.send("learn", { ticket: 1 });
    await until("a seat is given", () => seat);
    const joined = await colyseus.sdk.consumeSeatReservation<any>(seat.reservation);
    joined.onMessage("*", () => {});
    await joined.leave();
    await until("the room is gone", () => !colyseus.getRoomById(joined.roomId));
    lobby.send("guide", { hidden: true });
    await until("it's put away", () => profile?.guide.hidden);
    assert.deepStrictEqual(profile.guide.done, [], "stopping doesn't count as done");
    lobby.send("starter", { planets: ["cindra", "vitrix"] });
    await until("steps are still counted", () => profile.guide.done.includes("starter"));
  });
});

describe("first steps", () => {
  it("are put away for regulars who played before there was a list", () => {
    savePlayer("regular", { coins: 40, starter: true });
    assert.deepStrictEqual(loadProfile("regular").guide, { done: ["starter"], hidden: true });
    assert.deepStrictEqual(loadProfile("nobody-yet").guide, { done: [], hidden: false });
  });
});
