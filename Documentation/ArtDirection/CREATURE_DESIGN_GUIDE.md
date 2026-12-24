# Creature design guide

**Creatures, Gear, Tricks and energy cards** are modelled in Blender by a script each. How that works, what they look
like and how they're checked is in [`Documentation/CreatureArt/`](../CreatureArt/README.md). Start there; this page only
has what every planet's creatures share, and the older way of building that the café and the table still use.

## Planets

| | Bodies | Accents | Light | Habits |
|---|---|---|---|---|
| Cindra | reds and burnt browns | black iron, ember | orange | horns, cracks, fire on the head |
| Vitrix | blues | brass, pearl | ice cyan | fins, lenses, bubbles, things that float |
| Mosshara | greens and earth | petals, wood | lime | leaves on the head, short legs |
| Nocthra | violets, dusk | bone, pink | pink | capes, hoods, moons, too many eyes |
| Café | caramel, chocolate, teal enamel | copper, frosting | amber | made of crockery and pastry, and not to be eaten |

## Things on the table and in the café

Mugs, moons, ships, furniture and Deathskull's swarm are lists of simple parts in `src/client/parts.ts` (`PROPS`) and
`src/client/cafeParts.ts` (`ROOM_PROPS`). `pnpm art:models` melts each into one model in `public/assets/models.bin`.

### The parts

`[shape, color, [x, y, z], [width, height, depth], [turn]?, glow?, kind?]`, facing +Z, about 1 unit tall, turned in radians.

| Shape | Becomes | Note |
|---|---|---|
| `ball` | an ellipsoid, melted into its neighbours | the material of nearly everything |
| `cone` | a horn or an ear with a slight swell | a wide flat one (depth below 0.095) becomes a wing of five overlapping blades |
| `tube` | a rounded cylinder | `strand()` chains it for necks, wires and spouts |
| `box` | a block with rounded edges | for things that were built |
| `gem` | a cut crystal, or a round lamp if it glows | |
| `ring`, `hoop` | a thick and a fine loop | a glowing ring wider than 0.3 becomes two fine loops with sparks |

Helpers: `pair(side => part)`, `around(count, (angle, i) => part)`,
`strand(color, points, from, to, kind, glow)`, `along(steps, t => point)`, and these for what grows:

| Helper | Makes |
|---|---|
| `limb(color, points, from, to)` | an arm, leg, neck or tail that melts into the body |
| `horn(color, points, from, to)`, `beam(…, glow)` | a smooth, hard curve, and the same of light: a tongue of fire, a crescent |
| `spike(color, root, tip, wide, glow?, kind?)`, `crest(…)`, `claws(…)` | a spine, tooth or tip; a row of them along a back; three at the end of a foot |
| `blade(color, root, tip, wide)` | a feather, leaf or fin |
| `flame(color, [x, y, z], high)` | a fire with a hot heart |
| `bend(a, b, c)`, `both(side => parts)` | points on a curve, and several parts on both sides |

**What melts and what doesn't:** soft parts thicker than about 0.055 melt. Glowing, `metal`, `crystal`, `bone` and `eye`
parts, and thin ones, stay separate with clean edges. Write `"skin"` as the kind to force a part to melt.

### If the sculptor gets it wrong

| You see | Because | Do |
|---|---|---|
| two parts grew together that shouldn't | both are soft and closer than about 0.08 | make one `cloth` thinner than 0.055 or `metal`, or move it |
| a thin limb is broken or lumpy | thinner than two grid cells | make it 0.07 or more, use `strand` |
| a shredded wing or leaf | thinner than the grid, but melted | leave out `"skin"`: below 0.055 a `blade` stays crisp |
| a pinched seam | two balls that barely touch | overlap them by a third |
