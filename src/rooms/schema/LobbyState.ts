import { schema, t, type SchemaType } from "@colyseus/schema";
import { TABLES } from "../../shared/lobby.js";

export const GuestState = schema({
  name: t.string(),
  x: t.float32(),
  z: t.float32(),
  /** The table they sit at, or -1, and on which of its two chairs. */
  table: t.int8().default(-1),
  chair: t.uint8().default(0),
  /** In a match that isn't at one of these tables, because all were taken. */
  away: t.boolean().default(false),
  /** Writing something to say. */
  typing: t.boolean().default(false),
  /** Their coffee: 0 for none, 1 or 2 while it's made at that spout, 3 with the cup in hand. */
  coffee: t.uint8().default(0),
}, "GuestState");
export type GuestState = SchemaType<typeof GuestState>;

export type TableStatus = "free" | "waiting" | "playing";

export const TableState = schema({
  status: t.string<TableStatus>().default("free"),
  /** A bot sits on the chair no guest is on. */
  bot: t.boolean().default(false),
  /** What to write above it: who waits, or the score. */
  text: t.string().default(""),
  /** The chair whose move it is, or -1. */
  turn: t.int8().default(-1),
  /** The match in miniature, every few seconds: see `writePreview`. */
  preview: t.string().default(""),
}, "TableState");
export type TableState = SchemaType<typeof TableState>;

export const LobbyState = schema({
  guests: t.map(GuestState),
  tables: t.array(TableState),
  /** How many of each single card the cashier has, by card and condition: see `wareKey`. */
  stock: t.map("uint32"),
}, "LobbyState");
export type LobbyState = SchemaType<typeof LobbyState>;

export function createLobbyState() {
  const state = new LobbyState();
  for (const _ of TABLES) { state.tables.push(new TableState()); }
  return state;
}
