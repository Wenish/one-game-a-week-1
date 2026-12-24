# Material library

This is about things built from parts: the table and the café. Creatures and what's on cards have their own:
[CreatureArt/MATERIAL_LIBRARY.md](../CreatureArt/MATERIAL_LIBRARY.md).

All numbers are in `FINISHES` in `src/client/style.ts`; the shaders are in `src/client/artDirection.ts`. The game and
the card painter read the same finishes, so change them there and nowhere else.

![Every finish on the golden assets](images/golden-assets.webp)

## The ten finishes

| Kind | Roughness | Metallic | Rim | Strokes | For | Not for |
|---|---|---|---|---|---|---|
| `skin` | 0.50 | 0 | 0.80 | 0.60 | bodies, heads, limbs. The default for `ball`, `cone` and `tube` in creatures; melts into its neighbours | anything manufactured |
| `painted` | 0.62 | 0 | 0.22 | 0.50 | wood, furniture, simple things. The default for `box` and `ring` | creatures' bodies |
| `ceramic` | 0.20 | 0 | 0.60 | 0.25 | mugs, the Rocket Kettle, beaks, claws | large flat surfaces |
| `metal` | 0.30 | 0.75 | 0.70 | 0.35 | brass and dark iron: buckles, rims, telescopes | whole bodies; bright silver |
| `crystal` | 0.14 | 0 | 1.00 | 0.20 | gems. | round things |
| `jelly` | 0.14 | 0 | 2.00 | 0.20 | clear flesh, ghosts. A rim above 1 switches on the light inside | more than one creature in ten |
| `cloth` | 0.92 | 0 | 0.40 | 0.70 | feathers, capes, hats, scarves | wet things |
| `stone` | 0.80 | 0 | 0.30 | 0.90 | rock, moons | skin |
| `bone` | 0.60 | 0 | 0.40 | 0.80 | strokes of paint laid on something (Deathskull). Never melts; links in a row become one ribbon | bodies |
| `eye` | 0.06 | 0 | 0.35 | 0 | dark eyes. Picked by itself for small dark balls (`INK`) that are taller than wide | |

- **Rim** is how much of the pink and cyan light catches the edge.
- **Strokes** is how visible the brush is.

```ts
// a brass ring, a glazed body, a feather
["ring", 0xffc27a, [0, 0.54, 0.315], [0.22, 0.3, 0.22], [Math.PI / 2, 0, 0], undefined, "metal"],
["ball", 0xe0382c, [0, 0.52, 0], [0.68, 0.64, 0.66], undefined, undefined, "ceramic"],
["ball", 0x2c6ad8, [0.2, 0.5, -0.1], [0.035, 0.105, 0.34], [0.4, 0.1, 0.1], undefined, "cloth"],
```

## Which function to call

| Call | Gives | Use it for |
|---|---|---|
| `paint(color, glow?, kind?)` | a PBR material with brush strokes, or a light | furniture and everything drawn from primitives. Cached: don't change what it returns |
| `sculpted()` | the one material all sculptures share | anything from `models.bin`; `buildModel()` does it for you |
| `halo(color, alpha, ring, thin)` | a flat pool of light (`ring` 0) or a fine ring (`ring` 1) | markers on the ground, waves, moons' rings. Yours to fade and destroy |
| `mote(color)` | a soft spark with a hot core | particles. Needs a square that faces the camera |
| `bubble(color)` | a thin film, bright where it curves away | Shield |
| `dissolving(color)` | a sculpture that burns away down to the height `data.burn[0]` | a monster struck by Deny. Not cached: destroy it |
| `planetSkin(color, lit)` | bands and storms with an atmosphere | energy planets, the planet outside. `lit` 0 is spent, 1 is ready |

## How the painted surface works

`paint()` and `sculpted()` share these functions in `HEADER`:

1. **`brushStrokes(p)`**: two noises stretched 1 : 3.2 and 1 : 5.8 along a diagonal, wide strokes 70% and hairs 30%, from -1 to 1. It's fixed to the model's own coordinates, so strokes move with the creature and don't stretch.
2. **`brushed(color, stroke, amount)`**: dark strokes mix 45% towards plum (`0.035, 0.018, 0.07` linear); light ones multiply by `1.42, 1.28, 1.3`.
3. **Roughness** falls by up to 0.12 where a stroke is light, so highlights break up.
4. **`edgeLight()`**: `(1 - N·V)³`, pink where the normal points left of the viewer, cyan where it points right, a third as much violet from above. It's art, not physics: it keeps outlines readable wherever the lamps are.

Sculptures add:

- **Relief** 0.0036 units deep from the same strokes, only on soft surfaces (roughness above 0.36).
- **Openness**, baked per point: light in hollows falls to 55%.
- **Lights with a body**: brightness times `0.42 + 0.72 (N·V)^1.4`, and white-hot by 30% in the middle.
- **Clear flesh**: clouds of the skin's color that drift inside, where you look straight in.
- **Painted reflection** for metal (`mirrored()`): pale sky above, dark horizon, violet below. The renderer has no environment map here, and metal without one is brown.

## What a sculpture stores per point

| | Bits | Range |
|---|---|---|
| Position | 3 x 16, as steps from the point before | by the size of the model |
| Normal | 3 x 8 | |
| Color + openness | 4 x 8 | sRGB; 0 closed to 1 open |
| Glow, roughness, metal, rim | 4 x 8 | glow / 4; 0 to 1; 0 to 1; rim / 2 |

There are no texture files for creatures. The arena, sky, ring and floor do have some
([ENVIRONMENT_ART_GUIDE.md](ENVIRONMENT_ART_GUIDE.md)).

## Adding a finish

1. Add its name to `MaterialKind` and its numbers to `FINISHES`.
2. Decide in `melts()` in `scripts/art/sculpt.ts` whether it flows into its neighbours.
3. Run `pnpm art:models`, then look at it under the showcase light next to the golden assets.
4. If the shader has to do something new, tell it with the four finish values. Don't add a second sculpture material: one material is what lets a full table be drawn quickly.

| Correct | Incorrect |
|---|---|
| `metal` in brass `0xffc25e` | `metal` in light gray: it turns lavender and looks like plastic |
| `jelly` over a saturated blue | `jelly` in white: it blows out |
| a new color with an old finish | a new finish for a new color |
