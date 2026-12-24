import assert from "assert";

import { createAmbience } from "../src/client/ambience.js";
import { AMBIENT_QUIET, SOUNDS, type Sound, type SoundId } from "../src/client/soundConfig.js";

describe("background sounds", () => {
  it("play one at a time with quiet between them, as often as the config says", () => {
    let seed = 1;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const seconds = (id: SoundId) => ({ spaceship: 6, chatter: 3.9, frother: 3.3 } as Record<string, number>)[id] ?? 1.5;
    const ambience = createAmbience(seconds, random);
    const played: { id: SoundId; at: number }[] = [];
    for (let i = 0; i < 4 * 3600 * 20; i++) {
      const id = ambience.tick(0.05);
      if (id) { played.push({ id, at: i * 0.05 }); }
    }
    for (let i = 1; i < played.length; i++) {
      const before = played[i - 1];
      assert.ok(played[i].at - before.at >= seconds(before.id) + AMBIENT_QUIET - 0.1, `${played[i].id} follows ${before.id} too soon`);
    }
    for (const [id, { every }] of Object.entries(SOUNDS) as [SoundId, Sound][]) {
      if (!every) { continue; }
      const times = played.filter((p) => p.id === id).map((p) => p.at);
      const gaps = times.slice(1).map((at, i) => at - times[i]);
      // only ships are always on time; the others can wait for a gap between two ships
      const late = id === "spaceship" ? 0.1 : 60;
      assert.ok(gaps.length > 50, `${id} played ${times.length} times`);
      assert.ok(Math.min(...gaps) >= every[0] - 0.1 && Math.max(...gaps) <= every[1] + late, `${id}: ${Math.min(...gaps)} to ${Math.max(...gaps)} s`);
    }
  });
});
