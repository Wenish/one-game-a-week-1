# Experiments

The question: how do we get from code to the sheet's quality, again and again, for 109 creatures? Tested on 24 December 2026 with the three golden creatures, in the game's own renderer.

![From top to bottom: A, B, and A without painted light](images/experiments.webp)

- **A, fuse** (top): forms are swept along curves, fused into one skin with a voxel remesh, then flattened into planes.
- **B, cage** (middle): the same forms joined by cutting (boolean union) and rounded by subdivision.
- **Without paint** (bottom): A, but the texture holds only colors. No painted light, gaps, edges or highlights.

Plates, turned metal and crystals are made the same way in A and B. The difference is only in bodies and limbs.

## Scores

1 (poor) to 5 (as good as the sheet), judged by eye by the one who built them, so read them as reasons rather than measurements.

| Criterion | Before | A, fuse | B, cage | A without paint |
|---|---|---|---|---|
| Silhouette | 2 | 4 | 4 | 4 |
| Sculpting | 1 | 4 | 3 | 4 |
| Materials | 2 | 4 | 4 | 2 |
| Face | 2 | 4 | 4 | 4 |
| Close to the sheet | 1 | 4 | 3 | 2 |
| Readable on the table | 3 | 4 | 4 | 3 |
| Production time | 4 | 4 | 3 | 4 |
| Repeatable | 5 | 5 | 4 | 5 |
| Simple technique | 4 | 3 | 2 | 3 |
| Performance | 3 | 4 | 4 | 4 |

## Measured

| | A, fuse | B, cage |
|---|---|---|
| Time for all three | 13.9 s | 20.6 s (with another job running beside it, so partly unfair) |
| Triangles of the full heron | 133,000 | 288,000 |
| Size of the three files | 94, 107, 114 KB | 94, 109, 116 KB |

- Building the heron twice with A gave the same file, byte by byte.
- B leaves visible cuts where forms meet, best seen at the heron's throat. A melts them.
- On the match table A and B can't be told apart.
- 12 new monsters on the table ran at 231 frames per second, 12 old ones at 220 (two runs each, same call, M4). So the new ones aren't slower.

## Decision

**A, with painted light, for every kind of creature.** The painted light is what brings it closest to the sheet: without it the kettle and the claws look flat. B stays available (`pnpm creatures --way cage`) but isn't needed.

One thing we took from the version without paint: its feathers had cleaner colors. Plates now get only 40% of the painted light.

**No skeletons.** Every point stores how much it follows and how, and the shader moves it. Shadows follow too. That was enough for trailing arms, wings, a turning ring and hovering stones, and it costs one draw call.

## Second round: chiselled and painted

The first golden creatures were turned down: too round, not painterly enough, and with brows and hoods the sheet doesn't have. What changed:

| Tried | Result |
|---|---|
| Brush strokes over round forms | Mottled, like watercolor. The strokes had no planes to describe |
| Fused forms cut into planes (`chisel`), each painted by itself | Reads as an illustration at once. Kept |
| The jelly's bell cut the same way | Dents and a smeared brim. It stays smooth, as on the sheet |
| Pale base colors | Washed out. Darker, purer colors and a varnish came much closer |
| Small regular feathers | Scales. Broad ones, two or three side by side, read as a wing |


## Third round: low-poly from the start

Wenish found the base still too round and sent a picture of the bare model from the video: a few large, flat, irregular faces with straight edges, in separate chunks. Ours was melted first and cut afterwards, which is the wrong way round.

| Tried | Result |
|---|---|
| Uneven chipped bevels along the edges of the cut forms | Tore the meshes apart, 340,000 triangles. Dropped |
| Building from low-poly blocks that push into each other | Straight edges for free, a third of the triangles, smaller files. Kept |
| A bell and a body from rings and sides | Reads as a globe with a grid. Dropped |
| Slicing big bodies from one block with uneven cuts (`stone`) | Irregular faces like on the sheet. Kept |
| The soft rim light of the shader | Floods whole flat faces. Only on clear flesh now; everything else has painted edges |

A and B above, the voxel remesh and `chisel` are gone from the kit. 12 new monsters ran at 234 and 208 frames per second, 12 old ones at 205 and 184 (same call, M4). Building all three takes about 20 seconds.

## Fourth round: nothing around, and a world that fits

Wenish asked for creatures without effects around them, for worlds on the cards and around the table in the same style, and for simple commons that get fancier by rarity.

| Tried | Result |
|---|---|
| Storm ring, gem, crystals and steam removed | Clearer outlines, and nothing to mistake for Gear or Shield |
| Card worlds from the same blocks and painter, in three steps (`sets.py`) | Figure and world belong together. Kept |
| The old stage with smooth stones, fog and strong brushwork | Blurred everything into the figure. Gone |
| Foil at full strength on rares | Hid the painted world. Now faint around the figure, stronger at the frame |
| Arena from hewn stones and faceted rocks (`arena.py`) | 5,800 triangles instead of 37,000 |
| Energy planets with noise on them | Hid the faces. One tone for each face reads at once |

12 new monsters on the new table: 267 and 266 frames per second, 12 old ones 220 and 215 (same call, M4). All 174 cards were repainted in about 35 minutes.
