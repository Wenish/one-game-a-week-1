# Modeling standards

How a roster file is written. The [pipeline](3D_ASSET_PIPELINE.md) says what happens to it, the [style guide](CREATURE_ART_STYLE_GUIDE.md) what it should look like.

## The file

`scripts/creatures/roster/<id>.py`, with the id of the card. Things without a model in the game go into `objects/`.

```python
"""Espresso Cat: a black cat who has made an espresso cup its own, and walks around in it."""
from kit.anatomy import *

FUR, PLUM = 0x3E3058, 0x6A5490

def build(c):
    cup(c, (0, 0.13, 0), 0.40, 0.44, 0xC8536A, sides=10, handle=1, drink=0x6A3A22)
    c.add("head", stone(...), mat="hide", rough=0)
    eyes(c, (0.128, 0.948, 0.225), 0.098, out=0.32, iris=0xFFC24A)
```

The first line is the name and the one idea. Colors that come up more than once get a name at the top. No clocks and no unseeded randomness: the same file always gives the same creature.

## Space

| | |
|---|---|
| Axes | x to its left, y up, it looks along +z |
| Ground | the lowest point is at y = 0 |
| Height | 1.0 to 1.4, never above 1.45. The game scales by cost |
| Width | up to about 1.3 |
| Swimmers and ghosts | hang upright above the ground, lowest point still at 0 |

## Blocks

| Part of a creature | Take |
|---|---|
| Body, head, shell, boulder | `stone`: one block, cut 20 to 34 times. `flats` where eyes, windows or plates sit |
| Limb, neck, tail, snout, horn | `block`: 3 to 5 rings, 5 to 8 sides |
| Whatever a lathe or a potter makes | `turned`: 8 to 12 sides |
| Feather, leaf, petal, cloth, ear | `plate`, `leaf`, `ear` |
| Wool, foam, clouds, bushes | 5 to 12 large `rock`s that overlap by a third |
| Eyes, lamps, berries | `ball`: the only round thing |

`kit/anatomy.py` has parts many share: `eyes`, `ear`, `leg`, `four_legs`, `arm`, `horn`, `wing`, `flame`, `cup`, `leaf`. They're a start. Change the numbers so that no two animals stand on the same legs.

## Rules

- **It has to work as bare clay** (`MORE="&bare=1&light=neutral"` with `look.sh`).
- Pieces push into each other by a tenth to a third of their size. A gap between two parts is an error, unless a creature is broken on purpose.
- One `c.add` for what is one material and moves together. 15 to 40 pieces are normal.
- `rough` 0 for `stone`, `rock` and eyes, 0.03 to 0.06 for things that were made, 0.08 to 0.12 for what grew.
- 800 to 3,500 triangles, 50 to 90 KB. Above 120 KB or 6,000 points the test fails.
- The camera of a match looks down from the front. Put the idea where it sees it: on the head, the back and the front, not under the belly.
