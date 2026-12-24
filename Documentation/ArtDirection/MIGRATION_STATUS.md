# Migration status

From cozy low-poly neon to Neon Cosmic Fantasy. **Status words:** *done* is in the game and checked; *systemic* is done
by the shared tools and looked at, but not redesigned one by one; *kept* didn't need to change; *open* isn't done.

| Category | Assets | Status | How |
|---|---|---|---|
| Golden assets | Storm Jelly, Rocket Kettle, Telescope Heron | done | redesigned part by part |
| Deathskull in Space Wood | monster, entrance, card | done | redrawn after the artist's painting |
| The small and cute monsters, and all that shared a body | 60 | done | designed again from nothing, with new bodies, faces, cards and mostly new names |
| Other monsters | 37 | systemic | original designs, melted into smooth sculptures with new eyes, finishes, light and occlusion |
| Gear as models | Rocket Kettle in 3D; the other 15 are only seen on cards | done | |
| Moons, mugs, decks, energy planets, tokens | all | done | sculpted, or with their own shader |
| Arena | 1 | done | modeled and baked in Blender |
| Sky, planet, rings | 1 | done | painted |
| Café: floor, counters, machine, robot, owl, tables, plants, sofa, signs | all | done | sculpted or rebuilt |
| Guests | all looks | done | smooth bodies, new skin tones, same hats |
| Spaceships | 4 | done | sculpted hulls, new flames |
| Card pictures: monsters and Gear | 115 | done | painted from the finer sculptures. Deathskull is with the three below |
| Card pictures: Tricks | 43 | done | a scene built and painted for each |
| Card pictures: energy | 16 | done | painted |
| Card pictures after someone's picture (Deathskull, Dose of Insanity, Deny) | 3 | done | drawn stroke by stroke |
| Rare cards' foil and worlds | 47 | done | same shaders, new figures and backs, calmer colors |
| Wear and grading cases | all | kept | already made to look like printed card |
| Effects: hit, block, capture, defeat, starlight, swarm, deny, finisher, shield, markers | all | done | new sparks, waves and film; same timing |
| Interface: match, menus, café, collection, boosters, grading, account, chat, sound, loading | all | done | colors, font, frames. Positions and behavior unchanged |
| Sounds | all | kept | not part of this |
| `cover.png` and `ITCH.md` | 2 | open | see below |

## Checked

- 101 sculptures are inside every range of `pnpm art:check`.
- All 177 cards looked at on contact sheets, and a selection at hand size and at full size.
- Every screen in the checklist of [QUALITY_VALIDATION.md](QUALITY_VALIDATION.md), in the real game, with no errors on the pages.
- `pnpm typecheck`, `pnpm test` and `pnpm smoke`.

![All cards' pictures](images/all-cards.webp)

| Before | After |
|---|---|
| ![](images/before-table.webp) | ![](images/after-table.webp) |
| ![](images/before-cards.webp) | ![](images/after-cards.webp) |
| ![](images/before-lobby.webp) | ![](images/after-lobby.webp) |

## Open

| What | Why | What to do |
|---|---|---|
| `cover.png` still shows the old look | the project's rules say it's only remade when asked for. `scripts/cover/` already uses the new models and font | ask for it, then `node scripts/cover/shoot.mjs` |
| `ITCH.md` has the tag "low-poly" | the same rule | take it out when the page is next changed |
| 37 monsters keep their old designs, with round eyes | they have a silhouette of their own, but look friendlier than the 60 new ones beside them | `glare()` instead of `eyes()` is the first step, then `pnpm art:cards <id>` |

## Known limits

- **No image generator was available.** Card pictures are renders of the sculptures, painted over by an algorithm. They have light, place and brushwork, but not the free drawing of a human illustrator. A painter could replace any of them: same file name, same size.
- **The renderer has no environment map, no ambient occlusion pass and no color grade.** Reflections on metal and light on edges are painted by the shader, and occlusion is baked, so a creature isn't darkened by the one next to it, only by its shadow.
- **Only the arena has painted textures.** Creatures have color per point, so their detail ends at about 0.02 units. In the largest finisher shot you can see that.
- **Sculptures are one mesh.** A creature hops, leans and trembles as a whole; it can't blink or move a limb. That was so before, too.
- **Card pictures are 480 pixels wide.** On a large high-density screen the biggest view of a common card is slightly soft.
- **It's slower than before:** about 105 frames per second instead of 162 for a full table on the laptop it was measured on ([LIGHTING_AND_RENDERING.md](LIGHTING_AND_RENDERING.md)). Weak graphics chips weren't tested.
- **Painting all cards takes about 80 minutes** on a ten-core laptop.
