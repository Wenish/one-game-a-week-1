# From an idea to the match table

```
scripts/creatures/roster/<id>.py     what the creature is: forms, colors, materials, motion
        │ sculpt_all.py + kit/        Blender, without a window
        ▼
full sculpture (90,000 to 200,000 triangles) + light copy (5,000 to 6,700)
        │ texture.py                  occlusion, curvature, unwrap, painting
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
    c.fuse("body", body, plane=0.65, cell=0.10, melt=8)                   # overlapping forms become one skin
    c.add("hood", lathe([...]), mat="metal")                              # keeps to itself
    c.add("claw", loft(...), mat="metal", hard=True, bevel=0.007)         # bevels every edge
    c.add("wing", tiles(surface, rows), mat="painted", follow=((0.1, 0.8, 0.1), 0.6, 0.1), phase=0.2)
```

y is up, creatures face +z and stand on y = 0. Forms are in `kit/shape.py`, each explained where it's defined.

- **Every form makes its own light version.** `lod=1.5` gives it more points, `few=dict(along=16)` sets them. `c.fuse` shares what is left of `BUDGET`.
- **`follow`** is (root, reach, amount): points further from the root trail further behind. `mode="orbit"` turns around the creature, `mode="hover"` floats.

## Two pictures, eight channels

| Where | What |
|---|---|
| Color picture | The painting: color, light, wear, gaps |
| Detail picture | Red and green: direction of the surface. Blue: glow |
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
| Hollow plates | Something inside pokes through. Lift the surface or shrink the body |
| Kinks in ribbons | Raise `few` |
| Lamps are white | Lower `glow` and pick a more saturated color |
