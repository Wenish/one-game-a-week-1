# Materials

Eight families, defined once in `scripts/creatures/kit/materials.py`. The painter, the game's shader and the card painter all use them. Vary one with `finish=dict(...)` on a piece instead of adding a new one.

| Name | For | Rough | Metal | Painted light | Character |
|---|---|---|---|---|---|
| `hide` | Skin, fur, bodies | 0.62 | 0 | 0.85 | Soft strokes, dark hollows |
| `ceramic` | Glazed clay, shells, dark eyes | 0.36 | 0 | 0.80 | Painted highlight |
| `metal` | Bronze, iron, brass | 0.46 | 0.55 | 1.00 | Hard light and dark bands, bright worn edges |
| `crystal` | Gems, ice | 0.16 | 0 | 0.80 | Sharp planes, brightest edges |
| `jelly` | Clear flesh, water | 0.26 | 0 | 0.55 | Deep in the middle, bright at the rim |
| `glow` | Lamps, fire, runes | 0.40 | 0 | 0.45 | Gives light. Keep it below 0.6 or it turns white |
| `painted` | Feathers, leaves, cloth, stone | 0.78 | 0 | 0.90 | Dry, clear strokes. Feathers use `light=0.42` |
| `energy` | Trails, smoke, rings of magic | 0.50 | 0 | 0.35 | Half clear, soft glow |

`eye` is a ninth for eyes and lenses: a lamp with a dark rim and no painted light.

## What the numbers do

| Key | Meaning |
|---|---|
| `rim` | How much pink and cyan light the edge catches |
| `clear` | How far you seem to look into it |
| `light` | How much light and shadow is painted into the color |
| `cells`, `crisp` | Size of a brush stroke, and how hard its border is |
| `edge`, `cavity` | How bright edges are, how dark gaps are |
| `gloss`, `tight` | Strength and size of the painted highlight |
| `shade`, `lit` | The colors that shadow and light move towards |

## In the shader

`creatureBit` in `src/client/artDirection.ts`: the painting gives 60% of itself as its own light and takes only 26% from the lamps. That is why creatures look painted on the table, in the showcase and in the café alike. On top come clear flesh, the thin line of light around each form, a mirrored horizon on metal, and slightly richer darks.
