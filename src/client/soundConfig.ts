/**
 * Every sound of the game in one place. To make one quieter or louder, change its `volume`. To swap one, put a new
 * file in `public/assets/sound/` and name it here. `scripts/audio/bake.py` made the ones that are there, all equally
 * loud; where they come from is in `CREDITS.md`.
 */

/** The channels of the mixer and how loud each is until the player changes it, 0 to 1. */
export const CHANNELS = {
  master: { name: "Everything", volume: 1 },
  music: { name: "Music", volume: 0.18 },
  ambience: { name: "Café", volume: 0.1 },
  sfx: { name: "Sounds", volume: 0.3 },
  ui: { name: "Buttons", volume: 0.18 },
};
export type Channel = keyof typeof CHANNELS;

export type Scene = "cafe" | "match";
/**
 * The music: one track after the other, from a random one on. `cafe` and `match` are how loud it is there. Each track
 * takes `fadeIn` and `fadeOut` seconds to come and go, with `pause` seconds between two.
 */
export const MUSIC = { tracks: ["music-1", "music-2", "music-3"], cafe: 1, match: 0.8, fadeIn: 4, fadeOut: 6, pause: 1 };
/** A recording of a real café, round and round. `seconds` is how long one round is, see `loop()` in `bake.py`. The channel "ambience" above is how loud it is overall. */
export const CAFE = { file: "cafe", seconds: 60.5, cafe: 1, match: 0.6 };
/** Seconds for the café to fade in at the start, and between the café and a match. */
export const FADE = { start: 4, scene: 2.5 };

export interface Sound {
  /** One of these, never the same twice in a row. */
  files: string[];
  channel: Channel;
  /** 0 to 1, before the channel's own volume. */
  volume: number;
  /** How much the pitch changes at random: 0.06 is up to 6% higher or lower. */
  vary?: number;
  /** Seconds before it can start again, so many at once don't pile up. 0.05 if not given. */
  gap?: number;
  /** Lowers the music to this for so many seconds. */
  duck?: { to: number; seconds: number };
  /** Plays by itself in the background: the fewest and the most seconds from one to the next, a new number each time. */
  every?: [min: number, max: number];
}

export const SOUNDS = {
  // ---- background ----
  // `volume` is how loud, `every` how often. Only one plays at a time, with `AMBIENT_QUIET` after it, so one can come later than it says.
  robot: { files: ["robot-1", "robot-2", "robot-3", "robot-4"], channel: "ambience", volume: 0.28, vary: 0.03, every: [50, 120] },
  /** A ship passing the window. `every` is how often one is seen, too; far ones are slower and quieter, see `ships.ts`. */
  spaceship: { files: ["spaceship"], channel: "ambience", volume: 0.4, vary: 0.03, every: [12, 18] },

  // ---- the café ----
  step: { files: ["step-1", "step-2", "step-3", "step-4", "step-5"], channel: "sfx", volume: 0.3, vary: 0.08 },
  coffeeMachine: { files: ["coffee-machine"], channel: "sfx", volume: 0.5, vary: 0.02 },
  /** Drinking coffee. */
  sip: { files: ["sip-1", "sip-2"], channel: "sfx", volume: 0.22, vary: 0.06 },
  /** A cup landing on the floor, and in the trash can or the cleaning robot. */
  cupDrop: { files: ["cup-drop-1", "cup-drop-2"], channel: "sfx", volume: 0.35, vary: 0.06 },
  cupTrash: { files: ["cup-trash"], channel: "sfx", volume: 0.4, vary: 0.06 },
  /** Sitting down at a table and getting up. */
  chair: { files: ["chair-1", "chair-2"], channel: "sfx", volume: 0.5, vary: 0.05 },

  // ---- boosters and grading ----
  register: { files: ["register"], channel: "sfx", volume: 0.5 },
  foilRip: { files: ["foil-rip"], channel: "sfx", volume: 0.6, vary: 0.05, duck: { to: 0.6, seconds: 1.2 } },
  cardFlip: { files: ["flip-1", "flip-2", "flip-3"], channel: "sfx", volume: 0.45, vary: 0.06 },
  /** A swipe reaches the wrapper, and a card is turned over: it whirls up, and comes down with `cardPlay`. */
  slash: { files: ["slash"], channel: "sfx", volume: 0.5, vary: 0.08, gap: 0.12 },
  whirl: { files: ["whirl"], channel: "sfx", volume: 0.42, vary: 0.05 },
  /** A super rare walks out, see `walkout.ts`: it spins into light (0.9 seconds), spotlights, hints, the gate until the show, steps, the show. */
  charge: { files: ["charge"], channel: "sfx", volume: 0.6, duck: { to: 0.25, seconds: 11 } },
  spotlight: { files: ["spotlight"], channel: "sfx", volume: 0.5 },
  walkoutBeat: { files: ["walkout-beat"], channel: "sfx", volume: 0.75 },
  walkoutGate: { files: ["walkout-gate"], channel: "sfx", volume: 0.6 },
  walkoutStep: { files: ["walkout-step"], channel: "sfx", volume: 0.8, vary: 0.03 },
  walkoutShow: { files: ["walkout-show"], channel: "sfx", volume: 0.75, duck: { to: 0.25, seconds: 4 } },
  // a common has only the flip
  revealUncommon: { files: ["reveal-uncommon"], channel: "sfx", volume: 0.35 },
  revealRare: { files: ["reveal-rare"], channel: "sfx", volume: 0.5, duck: { to: 0.55, seconds: 1.6 } },
  revealSuper: { files: ["reveal-super"], channel: "sfx", volume: 0.65, duck: { to: 0.4, seconds: 2.8 } },
  /** Handing in a card, the lens passing over it, and getting it back in its case. */
  gradeStamp: { files: ["stamp"], channel: "sfx", volume: 0.6 },
  gradeScan: { files: ["scan"], channel: "sfx", volume: 0.35 },
  gradeCase: { files: ["slab-click"], channel: "sfx", volume: 0.6 },

  // ---- the match ----
  cardHover: { files: ["card-hover"], channel: "sfx", volume: 0.15, vary: 0.08, gap: 0.08 },
  cardDraw: { files: ["card-draw-1", "card-draw-2", "card-draw-3"], channel: "sfx", volume: 0.4, vary: 0.07 },
  cardPlay: { files: ["card-slap-1", "card-slap-2", "card-slap-3"], channel: "sfx", volume: 0.75, vary: 0.06 },
  creatureSpawn: { files: ["spawn"], channel: "sfx", volume: 0.45, vary: 0.06, gap: 0.15 },
  /** Deathskull in Space Wood is played: the skull rises, roars after 0.75 seconds, and its swarm lands after 1.55. */
  swarm: { files: ["swarm"], channel: "sfx", volume: 0.75, duck: { to: 0.35, seconds: 2.8 } },
  /** Deny resolves: its barrier rises, shatters after 0.62 seconds, and its bolt lands after 0.74. */
  deny: { files: ["deny"], channel: "sfx", volume: 0.6, duck: { to: 0.45, seconds: 1.7 } },
  /** Thunder Bolt: a drum roll as light runs together, a breath, the lightning lands after 0.8 seconds, strikes twice more, and it rolls away. */
  thunder: { files: ["thunder"], channel: "sfx", volume: 0.65, duck: { to: 0.35, seconds: 2.4 } },
  /** Horizon's Edge strikes: a black hole opens, the cut goes through after 0.4 seconds and the hole falls in after 0.9. */
  sever: { files: ["sever"], channel: "sfx", volume: 0.65, duck: { to: 0.4, seconds: 1.7 } },
  creatureMove: { files: ["move-1", "move-2"], channel: "sfx", volume: 0.5, vary: 0.07, gap: 0.1 },
  attack: { files: ["attack"], channel: "sfx", volume: 0.4, vary: 0.07, gap: 0.2 },
  hit: { files: ["hit-1", "hit-2", "hit-3"], channel: "sfx", volume: 0.75, vary: 0.08, duck: { to: 0.65, seconds: 0.8 } },
  block: { files: ["block"], channel: "sfx", volume: 0.55, vary: 0.06 },
  creatureDefeat: { files: ["defeat-creature"], channel: "sfx", volume: 0.45, vary: 0.07, gap: 0.1 },
  turn: { files: ["turn"], channel: "sfx", volume: 0.5 },
  /** Once a second when a player's time runs out, from this many seconds on: `TIMER_SECONDS`. */
  timer: { files: ["timer-tick"], channel: "sfx", volume: 0.35 },
  victory: { files: ["victory"], channel: "sfx", volume: 0.7, duck: { to: 0.35, seconds: 3.4 } },
  defeat: { files: ["defeat"], channel: "sfx", volume: 0.6, duck: { to: 0.45, seconds: 2.8 } },

  // ---- buttons ----
  click: { files: ["click-1", "click-2"], channel: "ui", volume: 0.7, vary: 0.05 },
  hover: { files: ["hover"], channel: "ui", volume: 0.2, vary: 0.05, gap: 0.08 },
  error: { files: ["error"], channel: "ui", volume: 0.8, gap: 0.3 },
} satisfies Record<string, Sound>;
export type SoundId = keyof typeof SOUNDS;

/** Seconds of quiet after every background sound, and how loud they are in a match next to the café. */
export const AMBIENT_QUIET = 2;
export const AMBIENT_IN_MATCH = 0.6;

export const TIMER_SECONDS = 5;
/** On the other player's time the clock and the bell are this much quieter. */
export const THEIRS = 0.45;
/** How far a guest in the café can be heard, and how loud others' steps are next to your own. */
export const EARSHOT = 6;
export const OTHERS_STEPS = 0.4;
