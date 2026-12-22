import assert from "assert";

import type { LobbyRoom } from "../src/rooms/LobbyRoom.js";
import { TABLES, TABLE_RADIUS, clearSpot, distance, step, type Walker } from "../src/shared/lobby.js";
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
