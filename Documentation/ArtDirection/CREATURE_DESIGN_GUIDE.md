# Creature design guide

A creature is a list of simple parts in `MODELS` in `src/client/parts.ts`. `scripts/art/sculpt.ts` melts them into one
sculpture for the table, and into a finer one for the card. So there's one source, and the card always shows the
creature you play.

![Monsters of all four planets](images/creatures.webp)

## What makes one good

1. **A silhouette with one idea.** A kettle that is a rocket. A heron with a telescope. Fill the shape with black: can you still name it?
2. **A big form, a middle form and a small one.** Body, then wings or a hat, then a lamp or a buckle. If all parts are the same size it looks like gravel.
3. **A face that stares you down.** `glare()`: two narrow slits of light in dark sockets, higher on the outside, under a heavy brow. A new creature is wild, proud or sinister, never a toy or a baby animal: no big round eyes, no smile, no ball for a body. The older ones still have round `eyes()`.
4. **A pose.** It crouches, rears up, spreads its wings or leans on a weapon. Claws, horns, fangs and tails give the outline its points. Something it holds or wears shows what its card does: scales for energy, a shield for Shield, a second creature under glass for a copy.
5. **One light with a reason,** plus small freckles along the flanks, which every creature gets by itself.
6. **It stands.** Feet at y = 0, weight over them. What floats has a ring of light or drops beneath it.

## The parts

`[shape, color, [x, y, z], [width, height, depth], [turn]?, glow?, kind?]`, facing +Z, about 1 unit tall, turned in radians.

| Shape | Becomes | Note |
|---|---|---|
| `ball` | an ellipsoid, melted into its neighbours | the material of nearly everything |
| `cone` | a horn or an ear with a slight swell | a wide flat one (depth below 0.095) becomes a wing of five overlapping blades |
| `tube` | a rounded cylinder | `strand()` chains it for necks, wires and spouts |
| `box` | a block with rounded edges | for things that were built |
| `gem` | a cut crystal, or a round lamp if it glows | |
| `ring`, `hoop` | a thick and a fine loop | a glowing ring wider than 0.3 becomes two fine loops with sparks |

Helpers: `eyes(y, z, gap, size)`, `pair(side => part)`, `around(count, (angle, i) => part)`,
`strand(color, points, from, to, kind, glow)`, `along(steps, t => point)`, and these for what's alive:

| Helper | Makes |
|---|---|
| `glare(light, y, z, gap, size, tilt)` | the eyes |
| `limb(color, points, from, to)` | an arm, leg, neck or tail that melts into the body |
| `horn(color, points, from, to)`, `beam(…, glow)` | a smooth, hard curve, and the same of light: a tongue of fire, a crescent |
| `spike(color, root, tip, wide, glow?, kind?)`, `crest(…)`, `claws(…)` | a spine, tooth or tip; a row of them along a back; three at the end of a foot |
| `blade(color, root, tip, wide)` | a feather, leaf or fin |
| `flame(color, [x, y, z], high)` | a fire with a hot heart |
| `bend(a, b, c)`, `both(side => parts)` | points on a curve, and several parts on both sides |

**Bodies to start from:** `prowler()` (a hunter on four legs, with `jaws()` as its head), `charger()` (heavy, on hooves), `brute()` (walks
on its fists), `hooded()` (someone in a torn coat, with `arm()`), `raptor()` (a bird with its wings up) and `imp()` (small, with claws).
A body is only a start: change the head, add the one odd thing, and make its outline differ from the others with the same body.

**What melts and what doesn't:** soft parts thicker than about 0.055 melt. Glowing, `metal`, `crystal`, `bone` and `eye`
parts, and thin ones, stay separate with clean edges. Write `"skin"` as the kind to force a part to melt.

## Make one, step by step

1. Write one sentence: *what is it, and what is odd about it?* Put it as the comment behind its id.
2. Block it out with 3 to 5 balls. Look: `pnpm art:models && pnpm art:look out.png "view=showcase&ids=<id>&across=1"`.
3. Add the one odd thing, large. Then the face. Then the light.
4. Pick finishes: two or three ([MATERIAL_LIBRARY.md](MATERIAL_LIBRARY.md)).
5. Look at it from the gameplay camera: `"view=table&ids=<id>,vitrix-m4,cindra-m6"`. That's the picture that counts.
6. `pnpm art:check`, and fix what it says ([QUALITY_VALIDATION.md](QUALITY_VALIDATION.md)).
7. Paint its card: `pnpm art:cards <id>`.
8. `pnpm test` fails if the sculpture or the painting is missing.

## Planets

| | Bodies | Accents | Light | Habits |
|---|---|---|---|---|
| Cindra | reds and burnt browns | black iron, ember | orange | horns, cracks, fire on the head |
| Vitrix | blues | brass, pearl | ice cyan | fins, lenses, bubbles, things that float |
| Mosshara | greens and earth | petals, wood | lime | leaves on the head, short legs |
| Nocthra | violets, dusk | bone, pink | pink | capes, hoods, moons, too many eyes |
| Café | caramel, chocolate, teal enamel | copper, frosting | amber | made of crockery and pastry, and not to be eaten |

## Correct and incorrect

| Correct | Incorrect |
|---|---|
| a neck as a `strand` of `skin` from body to head | a head that floats over a body with a gap |
| antlers that are dark at the root and lit at the tips | antlers in flat neon |
| feathers in three rows, each shorter and darker than the last | one flat triangle as a wing |
| 0.03 to 0.05 for a lamp on a cheek | a lamp the size of the eye: it steals the gaze |
| new detail where the camera looks: head, back, shoulders | detail on the belly, which is never seen |

## If the sculptor gets it wrong

| You see | Because | Do |
|---|---|---|
| two parts grew together that shouldn't | both are soft and closer than about 0.08 | make one `cloth` thinner than 0.055 or `metal`, or move it |
| a thin limb is broken or lumpy | thinner than two grid cells | make it 0.07 or more, use `strand`, or add the id to `FINER` |
| a big black ball instead of an eye or a mouth | a turned `ball` of kind `bone` is taken for a stroke of `horn()` | give it the kind `eye` |
| a shredded wing or leaf | thinner than the grid, but melted | leave out `"skin"`: below 0.055 a `blade` stays crisp |
| a pinched seam | two balls that barely touch | overlap them by a third |
| a "facets" warning | a long creature on a coarse grid | add the id to `FINER` with 50 to 60 |
