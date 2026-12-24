import { AMBIENT_QUIET, SOUNDS, type Sound, type SoundId } from "./soundConfig.js";

/**
 * Decides when the background sounds of `soundConfig.ts` play, those with `every`: one at a time, with quiet after each.
 * Ships keep their time, since they're seen as well. The others wait for a gap that's long enough.
 */
export function createAmbience(seconds: (id: SoundId) => number, random = Math.random) {
  const sounds = (Object.entries(SOUNDS) as [SoundId, Sound][]).filter(([, { every }]) => every)
    .map(([id, { every: [min, max] }]) => ({ id, min, max, wait: random() * max }));
  const ship = sounds.find(({ id }) => id === "spaceship");
  let busy = 0;

  return {
    /** What starts now, if anything. */
    tick(dt: number): SoundId | null {
      busy -= dt;
      for (const sound of sounds) { sound.wait -= dt; }
      const fits = (id: SoundId) => busy <= 0 && seconds(id) + AMBIENT_QUIET <= ship.wait;
      const next = ship.wait <= 0 ? ship : sounds.filter(({ id, wait }) => wait <= 0 && fits(id)).sort((a, b) => a.wait - b.wait)[0];
      if (!next) { return null; }
      next.wait = next.min + random() * (next.max - next.min);
      busy = seconds(next.id) + AMBIENT_QUIET;
      return next.id;
    },
  };
}
