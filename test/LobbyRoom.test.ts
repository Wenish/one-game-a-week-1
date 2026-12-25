import assert from "assert";

import type { CafeRoom } from "../src/rooms/CafeRoom.js";
import type { LobbyRoom } from "../src/rooms/LobbyRoom.js";
import { CARDS } from "../src/shared/cards.js";
import { BIN, CHAT_LENGTH, COFFEE, CUP_IN_HAND, ROBOT, SIPS, SPOUTS, TABLES, TABLE_RADIUS, cleanChat, clearSpot, distance, readPreview, step, type Walker } from "../src/shared/lobby.js";
import { colyseus, until } from "./server.js";

describe("walking", () => {
  it("reaches every table and the far corners without crossing a table", () => {
    const goals = [...TABLES, { x: -99, z: -99 }, { x: 99, z: 99 }, { x: 99, z: -99 }, { x: -99, z: 99 }].map(clearSpot);
    for (const from of goals) {
      for (const goal of goals) {
        const w: Walker = { ...from, dx: 0, dz: 0, goal };
        for (let i = 0; i < 400 && w.goal; i++) {
          step(w, 0.05);
          assert.ok(TABLES.every((t) => distance(t, w) > TABLE_RADIUS - 0.01));
        }
        assert.strictEqual(w.goal, null, `stuck going from ${JSON.stringify(from)} to ${JSON.stringify(goal)}`);
      }
    }
  });
});

describe("cleanChat", () => {
  it("keeps what people write and drops what would break a bubble", () => {
    assert.strictEqual(cleanChat("  hi\n\tthere  "), "hi there");
    assert.strictEqual(cleanChat("Привет, 你好 ☕ 👩‍🚀"), "Привет, 你好 ☕ 👩‍🚀");
    assert.strictEqual(cleanChat("a\u202eb\u200b\u0007c"), "abc");
    assert.strictEqual(cleanChat("e" + "\u0301".repeat(50)), "e\u0301\u0301");
    assert.strictEqual([...cleanChat("🌙".repeat(500))].length, CHAT_LENGTH);
    for (const nothing of ["", " \n ", "\u200d", null, 7, { text: "x" }]) { assert.strictEqual(cleanChat(nothing), ""); }
  });
});

describe("LobbyRoom", () => {
  beforeEach(async () => { await colyseus.cleanup(); });

  async function enter(room: LobbyRoom, options = {}) {
    const lobby = await colyseus.connectTo(room as any, options) as any;
    const seats: any[] = [], refusals: any[] = [];
    lobby.onMessage("seat", (seat: any) => seats.push(seat));
    lobby.onMessage("refused", (refusal: any) => refusals.push(refusal));
    /** Sits down for real: joins the match the lobby reserved. */
    const sit = async (table?: number) => {
      const count = seats.length;
      lobby.send("sit", { table, ticket: count });
      await until("a seat is given", () => seats.length > count);
      const match = await colyseus.sdk.consumeSeatReservation<any>(seats[count].reservation);
      for (const type of ["hand", "events", "refused"]) { match.onMessage(type, () => {}); }
      return match;
    };
    return { lobby, sit, refusals, id: lobby.sessionId as string };
  }
  const create = async () => await colyseus.createRoom("lobby", {}) as unknown as LobbyRoom;

  it("shows guests to each other as they walk, and when they leave", async () => {
    const room = await create();
    const a = await enter(room, { name: "Mochi" });
    const b = await enter(room, { name: "Mochi" });
    await until("both are seen", () => b.lobby.state.guests.size === 2);
    assert.strictEqual(room.state.guests.get(a.id).name, "Mochi");
    assert.notStrictEqual(room.state.guests.get(b.id).name, "Mochi", "names are unique");
    a.lobby.send("walk", { x: NaN, z: "no" });
    a.lobby.send("walk", { x: 0, z: -2 });
    await until("b sees a arrive", () => Math.abs(b.lobby.state.guests.get(a.id).z + 2) < 0.01);
    await a.lobby.leave();
    await until("a is gone", () => b.lobby.state.guests.size === 1);
  });

  it("makes free coffee: guests wait at the machine, then walk off with an espresso that drinks itself", async () => {
    const room = await create();
    const guests = [await enter(room), await enter(room), await enter(room)];
    const [a, b, c] = guests;
    const denied: string[] = [];
    for (const { lobby } of guests) { lobby.onMessage("profile", () => {}); lobby.onMessage("denied", (reason: string) => denied.push(reason)); }
    const of = (guest: typeof a) => room.state.guests.get(guest.id);
    a.lobby.send("coffee"); // too far away
    for (const { lobby } of guests) { lobby.send("walk", COFFEE); }
    await until("all are at the machine", () => guests.every((g) => distance(of(g), COFFEE) < 0.01));
    assert.strictEqual(of(a).coffee, 0);
    a.lobby.send("coffee");
    await until("b sees a's coffee being made", () => b.lobby.state.guests.get(a.id).coffee === 1);
    const ordered = Date.now();
    b.lobby.send("coffee");
    await until("the other spout is used", () => of(b).coffee === 2);
    c.lobby.send("coffee");
    await until("c has to wait", () => denied.length === 1);
    assert.strictEqual(of(c).coffee, 0);
    const spot = { x: COFFEE.x + SPOUTS[0], z: COFFEE.z };
    a.lobby.send("sit", { table: 0, ticket: 5 });
    await until("a can't sit down yet", () => a.refusals.some((r) => r.ticket === 5));
    a.lobby.send("walk", { x: 0, z: 3 });
    await until("the cup is in a's hand", () => {
      if (of(a).coffee === 1) { assert.deepStrictEqual({ x: of(a).x, z: of(a).z }, spot); }
      return of(a).coffee === CUP_IN_HAND;
    });
    assert.ok(Date.now() - ordered > 3000);
    await until("a walks off with it", () => of(a).z > 0 && of(a).coffee === CUP_IN_HAND);
    await until("the cup is empty", () => of(a).sips === 0);
    assert.ok(Date.now() - ordered > 5500);
    assert.strictEqual(of(a).coffee, CUP_IN_HAND, "an empty cup stays in the hand");
    a.lobby.send("walk", BIN);
    await until("a is at the trash can", () => distance(of(a), BIN) < 0.01);
    a.lobby.send("drop");
    await until("the cup is in the trash", () => of(a).coffee === 0);
    assert.strictEqual(room.state.litter.size, 0);
  });

  it("lets guests sip a cappuccino themselves and drop the cup, which the robot eats after a while", async () => {
    const room = await create();
    room.litterSeconds = 1;
    const a = await enter(room);
    const guest = room.state.guests.get(a.id);
    a.lobby.send("walk", COFFEE);
    await until("a is at the machine", () => distance(guest, COFFEE) < 0.01);
    a.lobby.send("coffee", { drink: "cappuccino" });
    a.lobby.send("sip"); // too early
    a.lobby.send("drop");
    await until("the cup is in a's hand", () => guest.coffee === CUP_IN_HAND);
    assert.strictEqual(guest.sips, SIPS.cappuccino);
    for (let i = 0; i < 5; i++) { a.lobby.send("sip"); } // one at a time
    await until("a took a sip", () => guest.sips < SIPS.cappuccino);
    a.lobby.send("walk", { x: 3.4, z: -1.6 });
    await until("a walked off", () => guest.x > 3.3);
    assert.strictEqual(guest.sips, SIPS.cappuccino - 1);
    guest.sips = 1;
    a.lobby.send("sip");
    await until("the cup is empty", () => guest.sips === 0);
    a.lobby.send("sip");
    a.lobby.send("drop");
    await until("the cup is seen on the floor", () => a.lobby.state.litter.size === 1);
    assert.strictEqual(guest.sips, 0);
    assert.strictEqual(guest.coffee, 0);
    const [cup] = [...room.state.litter.values()];
    assert.ok(distance(cup, guest) < 0.5 && !cup.spilled);
    await until("the robot ate it", () => a.lobby.state.litter.size === 0);
    assert.ok(distance(room.state.robot, cup) <= ROBOT.reach + 0.01);
    await until("the robot is back", () => distance(room.state.robot, ROBOT) < 0.01);
  });

  it("lets guests talk to everyone on the floor, but not flood it", async () => {
    const room = await create();
    const [a, b] = [await enter(room), await enter(room)];
    const heard: any[] = [];
    let refused = 0;
    a.lobby.onMessage("chat", () => {});
    b.lobby.onMessage("chat", (said: any) => heard.push(said));
    a.lobby.onMessage("chatRefused", () => { refused++; });
    a.lobby.send("typing", true);
    await until("b sees a typing", () => b.lobby.state.guests.get(a.id)?.typing);
    a.lobby.send("chat", { text: "not a line" });
    a.lobby.send("chat", "  hello   there ");
    await until("b hears a", () => heard.length === 1);
    assert.deepStrictEqual(heard[0], { id: a.id, text: "hello there" });
    await until("a stopped typing", () => !b.lobby.state.guests.get(a.id).typing);
    for (let i = 0; i < 10; i++) { a.lobby.send("chat", `${i}`); }
    await until("a is slowed down", () => refused > 0 && refused + heard.length === 11);
    assert.ok(heard.length < 7);
  });

  it("starts a match between two guests who sit at the same table, and turns a third away", async () => {
    const room = await create();
    const [a, b, c] = [await enter(room), await enter(room), await enter(room)];
    const first = await a.sit(3);
    await until("the table waits", () => b.lobby.state.tables[3].status === "waiting");
    const second = await b.sit(3);
    assert.strictEqual(first.roomId, second.roomId);
    await until("the table plays", () => c.lobby.state.tables[3].status === "playing" && second.state.phase === "playing");
    const names = [...room.state.guests.values()].map((g) => g.name);
    assert.deepStrictEqual([...second.state.sides].map((s: any) => s.name), names.slice(0, 2), "the match uses their names");
    assert.notStrictEqual(room.state.guests.get(a.id).chair, room.state.guests.get(b.id).chair);
    c.lobby.send("sit", { table: 3, ticket: 9 });
    await until("c is refused", () => c.refusals.some((r) => r.ticket === 9));
    assert.strictEqual(room.state.guests.get(c.id).table, -1);
    for (const [guest, match] of [[a, first], [b, second]] as const) { await match.leave(); guest.lobby.send("stand"); }
    await until("the table is free again", () => c.lobby.state.tables[3].status === "free" && c.lobby.state.guests.get(a.id).table === -1);
  });

  it("tells the café who waits for a player, and sends a quick player there", async () => {
    const room = await create();
    const [a, b] = [await enter(room), await enter(room)];
    const first = await a.sit(5);
    first.send("wait", { bot: false });
    await until("the table says so", () => b.lobby.state.tables[5].text === "Waiting for a player");
    const second = await b.sit();
    assert.strictEqual(first.roomId, second.roomId);
    await until("they play", () => second.state.phase === "playing");
  });

  it("brings quick players together, and seats a returning player again", async () => {
    const room = await create();
    const [a, b] = [await enter(room), await enter(room)];
    const matches = await Promise.all([a.sit(), b.sit()]);
    assert.strictEqual(matches[0].roomId, matches[1].roomId);
    const { table } = room.state.guests.get(a.id);
    const { name } = room.state.guests.get(a.id);
    await a.lobby.leave();
    await until("a left the floor", () => room.state.guests.size === 1);
    const again = await enter(room, { match: matches[0].roomId });
    assert.strictEqual(room.state.guests.get(again.id).table, table);
    assert.strictEqual(room.state.guests.get(again.id).name, name);
  });

  /** Asks the floor to let them watch a table, and joins that match. */
  async function watch(guest: Awaited<ReturnType<typeof enter>>, table: number) {
    let seat: any;
    guest.lobby.onMessage("seat", (answer: any) => { seat = answer; });
    guest.lobby.send("watch", { table, ticket: 50 });
    await until("a place to watch from", () => seat);
    const view = await colyseus.sdk.consumeSeatReservation<any>(seat.reservation);
    const got = { hands: 0, events: 0 };
    view.onMessage("hand", () => { got.hands++; });
    view.onMessage("events", () => { got.events++; });
    view.onMessage("refused", () => {});
    return { view, got };
  }

  it("lets guests watch two players, in sync, without a say or a look at the hands", async () => {
    const room = await create();
    const [a, b, c, d] = [await enter(room), await enter(room), await enter(room), await enter(room)];
    c.lobby.send("watch", { table: 2, ticket: 7 });
    await until("an empty table can't be watched", () => c.refusals.some((r) => r.ticket === 7));
    const players = [await a.sit(2), await b.sit(2)];
    const cafe = colyseus.getRoomById(players[0].roomId) as unknown as CafeRoom;
    await until("the match starts", () => cafe.state.phase === "playing");
    const { view, got } = await watch(c, 2);
    await watch(d, 2);
    await until("they see the match", () => view.state?.phase === "playing");
    assert.strictEqual(cafe.clients.length, 4);
    const { turn } = cafe.match;
    view.send("ready");
    view.send("endTurn");
    view.send("act", { type: "play", card: cafe.match.sides[turn].hand[0].id });
    view.send("rematch");
    const ends = players.find((p) => cafe.state.sides[turn].name === room.state.guests.get(p === players[0] ? a.id : b.id).name);
    cafe.match.sides[turn].hand[0].card = "cindra-m1";
    ends.send("act", { type: "play", card: cafe.match.sides[turn].hand[0].id });
    await until("the monster shows to everyone", () => [view, ...players].every((r) => r.state.monsters.size === 1));
    assert.strictEqual(cafe.match.turn, turn, "a spectator can't end the turn");
    ends.send("endTurn");
    await until("the next turn shows", () => view.state.turn === 1 - turn && view.state.phase === "playing");
    assert.ok(got.events > 0);
    assert.strictEqual(got.hands, 0);
    await until("the table shows the monster and the turn", () => {
      const { preview, turn } = b.lobby.state.tables[2];
      return readPreview(preview)?.pieces.length === 1 && turn !== -1;
    });
    const chair = [a, b].map((g) => room.state.guests.get(g.id)).find((g) => g.name === cafe.state.sides[turn].name).chair;
    assert.deepStrictEqual(readPreview(room.state.tables[2].preview).pieces[0], { chair, zone: -1, planet: 0, cost: CARDS["cindra-m1"].cost });
    await view.leave();
    await until("they stopped watching", () => cafe.clients.length === 3);
    assert.strictEqual(cafe.state.phase, "playing");
    assert.ok(!cafe.state.sides.some((s) => s.bot));
  });

  it("lets guests watch someone play a bot, until the player leaves", async () => {
    const room = await create();
    const [a, b] = [await enter(room), await enter(room)];
    const player = await a.sit(0);
    const cafe = colyseus.getRoomById(player.roomId) as unknown as CafeRoom;
    cafe.state.seconds = 1;
    await until("the bot sits at the table", () => b.lobby.state.tables[0].bot);
    const { view } = await watch(b, 0);
    let closed = false;
    view.onLeave(() => { closed = true; });
    await until("they see the match", () => view.state?.phase === "playing");
    await player.leave();
    await until("the match closes", () => closed);
    await until("the table is free", () => b.lobby.state.tables[0].status === "free" && b.lobby.state.tables[0].preview === "");
  });

  it("still finds a match when every table is taken", async () => {
    const room = await create();
    const guests = [];
    for (let i = 0; i < TABLES.length; i++) { guests.push(await enter(room)); await guests[i].sit(i); }
    for (const id of room.state.guests.keys()) { assert.notStrictEqual(room.state.guests.get(id).table, -1); }
    (room as any).matches.forEach((id: string) => { (colyseus.getRoomById(id) as any).lock(); });
    const late = await enter(room);
    const match = await late.sit();
    assert.ok(match.roomId);
    assert.ok(room.state.guests.get(late.id).away);
  });
});
