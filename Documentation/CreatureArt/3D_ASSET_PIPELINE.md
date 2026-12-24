# From an idea to the match table

```
scripts/creatures/roster/<id>.py     what the creature is: forms, colors, materials, motion
        │ sculpt_all.py + kit/        Blender, without a window
        ▼
full sculpture (90,000 to 200,000 triangles) + light copy (4,900 to 5,800)
        │ texture.py                  finds the planes and their edges, unwraps, paints
        ▼
color 512² · detail 256² · points     and ply/<id>.ply, painted, for the card
        │ pack.mjs                    meshopt, WebP
        ▼
public/assets/creatures/<id>.glb      one mesh, one draw call
```

Work files are in `node_modules/.cache/creatures`. Everything is seeded: the same file gives the same creature.

## You need

- Blender 4.5 (`BLENDER` if it isn't in the usual place)
- A Python with `numpy`, `scipy`, `pillow` and `xatlas` (`PYTHON`)

## A roster file

```python
from kit.shape import *
BUDGET = 5000                                    # triangles in the game

def build(c):
    body = loft([(0, 0.6, -0.3, 0.03), (0, 0.7, 0, 0.13)], 0x2A2756)      # x, y, z, half its width[, half its height]
    c.fuse("body", body, chisel=0.12, melt=8)                             # overlapping forms become one skin, then flat planes 0.12 wide
    c.add("hood", lathe([...]), mat="metal")                              # keeps to itself
    c.add("claw", loft(...), mat="metal", hard=True, bevel=0.007)         # bevels every edge
    c.add("wing", tiles(surface, rows), mat="painted", follow=((0.1, 0.8, 0.1), 0.6, 0.1), phase=0.2)
```

y is up, creatures face +z and stand on y = 0. Forms are in `kit/shape.py`, each explained where it's defined.

- **Every form makes its own light version.** `lod=1.5` gives it more points, `few=dict(along=16)` sets them. `c.fuse` shares what is left of `BUDGET`.
- **`chisel`** is the size of the planes: about 0.17 for a big body, 0.12 for a body, 0.08 for a neck, 0.035 for thin legs. `cut=0` leaves a form smooth: only for jelly. `lean=1.9` lets planes run along thin forms.
- **`c.mark`** lays one brush stroke by hand: shine on a glaze, light on a lens. Two to five for each main form. Not across planes: there it breaks up.
- **`c.slant = 0`** for creatures that are seen from the side, so that neither side is painted in shadow.
- **`follow`** is (root, reach, amount): points further from the root trail further behind. `mode="orbit"` turns around the creature, `mode="hover"` floats.

## The painting, layer by layer

The recipe is that of a Blender painter ([CG Geek: Arcane style rendering in Blender](https://www.youtube.com/watch?v=EWHCjienXJ0)), who does it with the Ucupaint add-on and by hand. `texture.py` does each step by rule.

| In the video | Here |
|---|---|
| A low-poly model with sharp edges, no round forms | `chisel` cuts every fused form into flat planes. `planes()` finds them again, with the edges between them |
| Base color, then strokes at 20% strength that show through each other | `blocks()`: a few flat patches for each plane. `dabs()` and `lay()`: three layers of strokes at 30 to 45%, which never cross an edge |
| Edge Detect, used faintly to lighten the edges | `along(…, "ridge")`: planes get 13% lighter towards an edge |
| Cracks, only near edges and broken up by noise | `cracks()`, for materials with `crack` |
| Ambient occlusion with a hard step, tinted dark blue, at half strength | Two hard steps, tinted blue |
| A shadow layer: dark lines where things touch | Ink, where one part lies on another and in creases |
| A highlight layer: thin cream strokes along the edges | Lines of light, thick where light falls and gone here and there |
| – | A violet glaze on what turns away from the light, and a varnish that deepens the darks: both read from the concept sheet |

## Two pictures, eight channels

| Where | What |
|---|---|
| Color picture | The painting: color, light, wear, gaps |
| Detail picture | How much it glows |
| `COLOR_0` | How much it follows, phase, way of moving, openness to light |
| `COLOR_1` | Roughness, metal, rim, clear |

Places on the texture are stored in steps of 1/2048, and points in steps of 1/4000 of half the creature's size. `src/client/creatures.ts` undoes both.

## In the game

`buildModel(id)` returns an empty container that fills when the file is there (`.ready`). The game loads the player's deck ahead (`preload`), anything else when it appears. A creature that can't be loaded is shown as a gem, and the match goes on.

## Limits

| | Limit | Goal |
|---|---|---|
| File | 120 KB | 92 KB on average, so all 109 fit |
| Points | 6,000 | 4,000 to 5,000 |
| Height | 1.46 | 1.0 to 1.4 |

`pnpm creatures:check` measures them, and `test/art.test.ts` fails above them. All assets together must stay under 20 MB. Until the old models are gone from `models.bin` both are in there, so remove them batch by batch.

## If something looks wrong

| You see | Because |
|---|---|
| Speckles on hard pieces | Doubled points. `add` and `fuse` weld them: use those |
| A knit pattern on flat sides | Long thin triangles. Give the high version more even steps |
| Plates look black | They shade each other. Each part is painted in its own range: check `cavity` |
| A plane with ragged borders | The planes are too small for the form. Raise `chisel` or `lean` |
| It looks washed out | Too many light colors. Start one step darker: light is added by the painter |
| Hollow plates | Something inside pokes through. Lift the surface or shrink the body |
| Kinks in ribbons | Raise `few` |
| Lamps are white | Lower `glow` and pick a more saturated color |
