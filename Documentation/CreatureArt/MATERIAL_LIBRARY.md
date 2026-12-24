# Materials

Eight families, defined once in `scripts/creatures/kit/materials.py`. The painter, the game's shader and the card painter all use them. Vary one with `finish=dict(...)` on a piece instead of adding a new one.

| Name | For | Painted light | Stroke | Character |
|---|---|---|---|---|
| `hide` | Skin, fur, bodies | 1.0 | 0.085 | Lively strokes, dark hollows |
| `ceramic` | Glazed clay, shells | 1.0 | 0.13 | Calm, broad patches |
| `metal` | Bronze, iron, brass | 1.0 | 0.12 | Harder light and dark, brightest edges |
| `crystal` | Gems, ice | 1.0 | 0.07 | Sharp planes, bright edges |
| `jelly` | Clear flesh, water | 0.55 to 0.8 | 0.16 | Deep in the middle, bright at the rim. The only one that stays smooth |
| `glow` | Lamps, fire, runes | 0.45 | 0.06 | Gives light. Keep it below 0.6 or it turns white |
| `painted` | Feathers, leaves, cloth, stone | 1.0 | 0.09 | Dry strokes. Feathers use `cavity=0.35`, stone `crack=1` |
| `energy` | Trails, smoke, rings of magic | 0.6 | 0.09 | Half clear, soft glow, no ink |

`eye` is a ninth for eyes and lenses: no painted light.

## What the numbers do

| Key | Meaning |
|---|---|
| `light` | How much light and shadow is painted into the color |
| `cells` | Size of a patch and of a brush stroke |
| `loose` | How much patches and strokes differ: 0 calm, 1 wild |
| `edge` | How bright the lines of light are |
| `line` | How strong the ink is |
| `cavity` | How dark gaps are |
| `crack` | Fine cracks along the edges |
| `shade`, `lit` | The colors that shadow and light move towards. Iron uses violet light (`lit=0xCDBCF4`), or it looks brown |
| `rim`, `clear` | For the game's shader: the line of light around the form, and how far you seem to look into it |
| `rough`, `metal` | For the lamps of the card painter. `metal` also makes painted light harder |

## In the shader

`creatureBit` in `src/client/artDirection.ts`: the painting shines with 86% of itself and takes only 12% from the lamps. That is why creatures look painted on the table, in the review room and in the café alike. On top come clear flesh and a hand-drawn line of light around each form. A second skin, a little bigger and turned inside out, draws the dark outline.
