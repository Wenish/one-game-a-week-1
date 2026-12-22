import assert from "assert";
import { generateKeyPairSync, sign } from "node:crypto";

import { readDiscordTicket } from "../src/discord.js";
import type { LobbyRoom } from "../src/rooms/LobbyRoom.js";
import { GUEST_NAMES, cleanName, uniqueName } from "../src/shared/lobby.js";
import { colyseus, until } from "./server.js";

const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const ticket = (data: object, key = privateKey) => {
  const payload = Buffer.from(JSON.stringify({ game: "one-game-a-week-1", id: "abc", name: "Ana", expires: Date.now() + 60_000, ...data })).toString("base64url");
  return `${payload}.${sign(null, Buffer.from(payload), key).toString("base64url")}`;
};

describe("Discord tickets", () => {
  const { DISCORD_LOGIN_KEY, STATE_DIRECTORY } = process.env;
  before(() => {
    process.env.DISCORD_LOGIN_KEY = publicKey.export({ type: "spki", format: "der" }).toString("base64");
    process.env.STATE_DIRECTORY = "/var/lib/weekly/one-game-a-week-1";
  });
  after(() => {
    delete process.env.DISCORD_LOGIN_KEY;
    delete process.env.STATE_DIRECTORY;
    Object.assign(process.env, DISCORD_LOGIN_KEY && { DISCORD_LOGIN_KEY }, STATE_DIRECTORY && { STATE_DIRECTORY });
  });

  it("says who the player is, once", () => {
    const one = ticket({});
    assert.deepStrictEqual(readDiscordTicket(one), { id: "abc", name: "Ana" });
    assert.strictEqual(readDiscordTicket(one), null);
  });

  it("refuses what it can't trust", () => {
    const [payload, signature] = ticket({ id: "mine" }).split(".");
    const forged = Buffer.from(Buffer.from(payload, "base64url").toString().replace("mine", "your")).toString("base64url");
    for (const bad of [
      `${forged}.${signature}`, ticket({}, generateKeyPairSync("ed25519").privateKey), ticket({ game: "one-game-a-week-2" }),
      ticket({ expires: Date.now() - 1 }), "", "a.b", null, 5, {},
    ]) { assert.strictEqual(readDiscordTicket(bad), null); }
  });

  it("makes names that fit and can't be mixed up", () => {
    assert.strictEqual(cleanName(" a\u202eb "), "ab");
    assert.strictEqual(cleanName("x".repeat(40)).length, 20);
    assert.strictEqual(cleanName("\u200b"), "Discord guest");
    assert.strictEqual(uniqueName("Ana", ["Ana", "Ana 2"]), "Ana 3");
    assert.strictEqual(uniqueName("Barista Bot", []), "Barista Bot 2");
  });

  describe("in the café", () => {
    beforeEach(async () => { await colyseus.cleanup(); });
    let people = 0;
    const fresh = () => `${people++} ${Math.random()}`;
    const newKey = () => `a secret key for discord ${fresh()}`;

    async function enter(room: LobbyRoom, key = newKey(), options = {}) {
      const lobby = await colyseus.connectTo(room as any, { key, ...options }) as any;
      const accounts: any[] = [], seats: any[] = [];
      let profile: any;
      lobby.onMessage("account", (answer: any) => { accounts.push(answer); });
      lobby.onMessage("profile", (answer: any) => { profile = answer; });
      lobby.onMessage("seat", (seat: any) => { seats.push(seat); });
      lobby.send("profile");
      await until("the profile arrives", () => profile);
      const ask = async (type: string, data: object) => {
        const before = accounts.length;
        lobby.send(type, data);
        await until("the door answers", () => accounts.length > before);
        return accounts[before];
      };
      const sit = async () => {
        lobby.send("sit", { table: 0, ticket: 1 });
        await until("a seat is given", () => seats.length);
        const match = await colyseus.sdk.consumeSeatReservation<any>(seats[0].reservation);
        for (const type of ["hand", "events", "refused", "deck"]) { match.onMessage(type, () => {}); }
        return match;
      };
      return { lobby, key, ask, sit, profile: () => profile, name: () => room.state.guests.get(lobby.sessionId).name };
    }
    const create = async () => await colyseus.createRoom("lobby", {}) as unknown as LobbyRoom;

    it("keeps what a guest has, shows their Discord name, and finds them again from anywhere", async () => {
      const room = await create(), id = fresh();
      const a = await enter(room, newKey(), { name: "Mochi" });
      a.lobby.send("starter", { planets: ["cindra", "nocthra"] });
      await until("the deck is there", () => a.profile().starter);
      const first = await a.ask("discord", { ticket: ticket({ id }) });
      assert.ok(first.claimed && first.profile.starter);
      assert.strictEqual(first.profile.discord, "Ana");
      assert.strictEqual(a.name(), "Ana");
      const again = await a.ask("discord", { ticket: ticket({ id }), key: first.key });
      assert.strictEqual(again.key, first.key, "a login that's theirs is kept");

      const b = await enter(room);
      const other = await b.ask("discord", { ticket: ticket({ id, name: "Ana Maria" }) });
      assert.ok(!other.claimed && other.profile.starter, "the same collection");
      assert.strictEqual(b.name(), "Ana Maria");
      assert.strictEqual((await enter(room, other.key)).name(), "Ana Maria 2", "the key is enough, and names stay unique");
      assert.ok(!JSON.stringify(room.state.toJSON()).includes(id));

      const out = await a.ask("logout", { key: first.key, guest: newKey() });
      assert.strictEqual(out.profile.discord, null);
      assert.strictEqual(a.name(), "Mochi", "back to the dessert");
      const bad = await a.ask("discord", { ticket: "made.up" });
      assert.ok(bad.error && !bad.key);
    });

    it("joins an account with a password, but never two collections", async () => {
      const room = await create(), id = fresh();
      const name = `Dis${Date.now() % 1e6}`, password = "correct horse";
      const a = await enter(room);
      const { key } = await a.ask("register", { name, password });
      const linked = await a.ask("discord", { ticket: ticket({ id }), key });
      assert.deepStrictEqual([linked.profile.account, linked.profile.discord, linked.key, linked.claimed], [name, "Ana", key, false]);
      const b = await enter(room);
      assert.strictEqual((await b.ask("discord", { ticket: ticket({ id }) })).profile.account, name);
      const c = await enter(room);
      await c.ask("register", { name: `${name}c`, password });
      assert.match((await c.ask("discord", { ticket: ticket({ id }) })).error, /own collection/);
      const next = await b.ask("discord", { ticket: ticket({ id: fresh(), name: "Bo" }) });
      assert.deepStrictEqual([next.profile.account, next.profile.discord, next.claimed], [null, "Bo", false], "someone else on this browser");
    });

    it("plays under the Discord name, also after a reload, and lets nobody else use it", async () => {
      const room = await create();
      const a = await enter(room), b = await enter(room);
      const { key } = await a.ask("discord", { ticket: ticket({ id: fresh() }) });
      const match = await a.sit();
      await b.sit();
      await until("the match starts", () => match.state.phase === "playing");
      assert.deepStrictEqual([...match.state.sides].map((s: any) => s.name), ["Ana", b.name()]);
      await a.lobby.leave();
      await until("a left the floor", () => room.state.guests.size === 1);
      const thief = await enter(room, newKey(), { match: match.roomId, name: "Ana" });
      assert.ok(GUEST_NAMES.includes(thief.name()));
      const back = await enter(room, key, { match: match.roomId });
      assert.strictEqual(back.name(), "Ana");
      assert.strictEqual(room.state.guests.get(back.lobby.sessionId).table, 0);
      const cafe = await colyseus.sdk.create("cafe", { name: "Ana" }) as any;
      await until("the state arrives", () => cafe.state.sides?.length === 2);
      assert.ok(GUEST_NAMES.includes(cafe.state.sides[0].name));
    });
  });
});
