/** Simulation rate in Hz. One input advances exactly one step at this rate. */
export const TICK_RATE = 30;

/** Meters, like everything in the simulation. The state's `y` runs along the 3D scene's `z`. */
export const ARENA_WIDTH = 20;
export const ARENA_HEIGHT = 15;

/** Half-extent of a player square, used for wall clamping. */
export const PLAYER_HALF = 0.5;

/** Units per second at full stick. */
export const PLAYER_SPEED = 6.5;
