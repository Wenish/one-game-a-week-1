import assert from "assert";
import type { TacticsRoom } from "../src/rooms/TacticsRoom.js";
import { loadProfile, playerOf } from "../src/profiles.js";
import { CARDS } from "../src/shared/cards.js";
import { DOCK, act, activeSeat, clash, finishTurn, startTurn, whyNot, type Action, type Match } from "../src/shared/rules.js";
import { TACTICS, tacticHint, type Tactic, type TacticHint } from "../src/shared/tactics.js";
import { colyseus, until } from "./server.js";

/** Plays a lesson with whatever `choose` does on the player's moves, until it's won or missed. */
function play(tactic: Tactic, choose: (hint: TacticHint, match: Match) => Action | "end") {
  const match = tactic.create();
  const said: string[] = [];
  startTurn(match);
  while (match.winner === -1) {
    if (match.showdown?.done) { clash(match, match.showdown.moon); continue; }
    const seat = activeSeat(match), hint = tacticHint(tactic, match);
    let action: Action | "end";
    if (seat === 1) { action = tactic.bot(match) ?? "end"; } else {
      assert.ok(hint?.action, `${tactic.name}: there's always a next step on your move`);
      if (hint.action !== "end") { assert.strictEqual(whyNot(match, 0, hint.action), null, hint.text); }
      action = choose(hint, match);
    }
    if (hint) { said.push(hint.text); }
    if (action === "end" && match.showdown) { action = { type: "pass" }; }
    if (action === "end") {
      finishTurn(match);
      if (match.winner !== -1 || (match.turn === 1 && match.round >= tactic.turns)) { break; }
      startTurn(match);
      continue;
    }
    assert.strictEqual(whyNot(match, seat, action), null);
    act(match, seat, action);
  }
  return { match, said };
}

const everything = (match: Match): Action[] => {
  const monsters = match.monsters.map((m) => m.id);
  return [
    ...match.sides[0].hand.flatMap(({ id, card }): Action[] => CARDS[card].aim === "table" ? [{ type: "play", card: id }] : monsters.map((monster) => ({ type: "play", card: id, monster }))),
    ...monsters.flatMap((monster) => [DOCK, 0, 1].map((to): Action => ({ type: "move", monster, to }))),
  ].filter((action) => whyNot(match, 0, action) === null);
};

describe("the advanced lessons", () => {
  const steps: Record<string, string[]> = {
    "Don't fight what you can move": ["play vitrix-t2", "move", "end"],
    "Small hit first": ["play cindra-rain", "play cindra-t2", "move", "end"],
    "One monster, two moons": ["move", "pass", "play vitrix-slip", "move", "pass", "move", "end"],
    "Step back to win": ["move", "end", "move", "pass", "end"],
    "Answer on their turn": ["end", "play vitrix-wrap", "pass", "pass", "move", "pass", "end"],
  };
  for (const tactic of TACTICS) {
    it(`"${tactic.name}" is won by doing what the bot says`, () => {
      const done: string[] = [];
      const { match, said } = play(tactic, ({ action, lost, text }, match) => {
        assert.ok(!lost, text);
        done.push(action === "end" ? (match.showdown ? "pass" : "end") : action.type === "play" ? `play ${match.sides[0].hand.find(({ id }) => id === action.card).card}` : action.type);
        return action;
      });
      assert.strictEqual(match.winner, 0);
      assert.deepStrictEqual(done, steps[tactic.name]);
      for (const text of [...said, tactic.learned, tactic.missed]) { assert.ok(text.length <= 215, `too long for the panel: ${text}`); }
    });

    it(`"${tactic.name}" isn't won by ending the turn, and the bot is right about whether it still can be`, () => {
      assert.notStrictEqual(play(tactic, () => "end").match.winner, 0);
      let seed = 11, won = 0, given = 0;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let game = 0; game < 300; game++) {
        // a few moves of the player's own, then what the bot says from there on
        let wild = Math.floor(random() * 5), hopeful = false, hopeless = false;
        const { match } = play(tactic, ({ action, lost }, match) => {
          if (wild-- > 0) { const all = everything(match); return all[Math.floor(random() * (all.length + 1))] ?? "end"; }
          if (lost) { hopeless = true; } else { hopeful = true; }
          assert.ok(!hopeless || lost, "what's lost stays lost");
          return action;
        });
        if (hopeful && !hopeless) { assert.strictEqual(match.winner, 0, `game ${game}: it said there was a way`); }
        if (hopeless) { given++; assert.notStrictEqual(match.winner, 0, `game ${game}: it said there was none`); }
        if (match.winner === 0) { won++; }
      }
      assert.ok(won > 0 && given > 0, `${won} won, ${given} given up`);
    });
  }
});

describe("TacticsRoom", () => {
  beforeEach(async () => { await colyseus.cleanup(); });

  /** Sits down at the advanced table, and does one thing after the other as the client would. */
  async function learn(key: string) {
    const lobby = await colyseus.sdk.joinOrCreate("lobby", { key }) as any;
    let seat: any;
    lobby.onMessage("seat", (data: any) => { seat = data; });
    lobby.onMessage("*", () => {});
    lobby.send("learn", { ticket: 1, advanced: true });
    await until("a seat is given", () => seat);
    const joined = await colyseus.sdk.consumeSeatReservation<any>(seat.reservation);
    joined.onMessage("*", () => {});
    await until("the lesson shows", () => joined.state.phase === "playing" && joined.state.lesson);
    const room = colyseus.getRoomById(joined.roomId) as unknown as TacticsRoom;
    room.pace = 0.02;
    /** Until it's over, by the bot's advice or by only ending turns. */
    const finish = async (follow: boolean) => {
      const over = () => (room.state.phase as string) === "over";
      for (let i = 0; i < 40; i++) {
        await until("it's the player's move, or over", () => over() || (room.state.phase === "playing" && activeSeat(room.match) === 0));
        if (over()) { break; }
        const { action } = tacticHint(TACTICS[room.state.tactic - 1], room.match), before = JSON.stringify(room.match);
        if (follow && action !== "end") { joined.send("act", action); } else if (room.match.showdown) { joined.send("act", { type: "pass" }); } else { joined.send("endTurn"); }
        await until("the step is made", () => JSON.stringify(room.match) !== before);
      }
      await until("the player sees that it's over", () => joined.state.phase === "over");
    };
    return { lobby, joined, room, finish };
  }

  it("sets a missed lesson up again, goes on after a win, and remembers how far you got", async () => {
    const key = "a-guest-who-wants-to-know-it-all", { joined, room, finish } = await learn(key);
    assert.strictEqual(joined.state.tactic, 1);
    await finish(false);
    assert.strictEqual(room.match.winner, -1);
    joined.send("rematch");
    await until("it starts again", () => joined.state.phase === "playing");
    assert.strictEqual(joined.state.tactic, 1);
    await finish(true);
    assert.strictEqual(room.match.winner, 0);
    joined.send("rematch");
    await until("the next one starts", () => joined.state.phase === "playing" && joined.state.tactic === 2);
    assert.strictEqual(loadProfile(playerOf(key)).tactics, 1);
    assert.deepStrictEqual(loadProfile(playerOf(key)).guide.done, []);
    await joined.leave();
    const again = await learn(key);
    assert.strictEqual(again.joined.state.tactic, 2, "it goes on where they stopped");
    for (let lesson = 2; lesson <= TACTICS.length; lesson++) {
      await until("the lesson is there", () => again.joined.state.phase === "playing" && again.joined.state.tactic === lesson);
      await again.finish(true);
      assert.strictEqual(again.room.match.winner, 0, TACTICS[lesson - 1].name);
      if (lesson < TACTICS.length) { again.joined.send("rematch"); }
    }
    const profile = loadProfile(playerOf(key));
    assert.deepStrictEqual([profile.tactics, profile.guide.done, profile.coins], [0, ["tactics"], 200], "all done, and it pays nothing");
  }).timeout(40_000);
});
