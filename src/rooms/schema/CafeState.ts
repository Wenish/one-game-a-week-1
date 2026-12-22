import { schema, t, type SchemaType } from "@colyseus/schema";

export const MonsterState = schema({
  id: t.uint16(),
  owner: t.uint8(),
  card: t.string(),
  zone: t.int8(),
  order: t.uint16(),
  bonus: t.uint8(),
  grown: t.uint8(),
  gear: t.string().default(""),
  damage: t.uint8(),
  tired: t.boolean(),
  used: t.uint8(),
  hushed: t.boolean(),
}, "MonsterState");
export type MonsterState = SchemaType<typeof MonsterState>;

export const MoonState = schema({
  holder: t.int8().default(-1),
  heldAtStart: t.int8().default(-1),
  shadow: t.uint8().default(0),
}, "MoonState");
export type MoonState = SchemaType<typeof MoonState>;

/** One player, as everyone sees them. What's in a hand goes to its owner in a "hand" message. */
export const SideState = schema({
  name: t.string().default(""),
  bot: t.boolean().default(false),
  connected: t.boolean().default(true),
  rematch: t.boolean().default(false),
  planets: t.array("string"),
  hand: t.uint8().default(0),
  deck: t.uint8().default(0),
  flipped: t.uint8().default(0),
  energy: t.uint8().default(0),
  score: t.uint8().default(0),
}, "SideState");
export type SideState = SchemaType<typeof SideState>;

export type Phase = "waiting" | "playing" | "resolving" | "finisher" | "over";

export const CafeState = schema({
  phase: t.string<Phase>().default("waiting"),
  /** Seconds left in the turn, or until a bot sits down. */
  seconds: t.uint8().default(0),
  round: t.uint8().default(1),
  turn: t.uint8().default(0),
  first: t.uint8().default(0),
  sudden: t.boolean().default(false),
  winner: t.int8().default(-1),
  winMoon: t.int8().default(-1),
  sides: t.array(SideState),
  moons: t.array(MoonState),
  monsters: t.map(MonsterState),
}, "CafeState");
export type CafeState = SchemaType<typeof CafeState>;
