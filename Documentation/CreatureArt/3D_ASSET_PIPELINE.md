# From an idea to the match table

```
scripts/creatures/roster/<id>.py     what the creature is: blocks, colors, materials, motion
        │ sculpt_all.py + kit/        Blender, without a window
        ▼
the blocks (1,700 to 2,700 triangles: this is the model in the game) + the same form with many points, to hold paint
        │ texture.py                  finds the planes and their edges, unwraps, paints
        ▼
color 512² · detail 256² · points     (with --card instead: the fine version, painted, for the card)
        │ pack.mjs                    meshopt, WebP
        ▼
public/assets/creatures/<id>.glb      one mesh, one draw call
```

Things that only appear on cards (Tricks, Gear, energy) are made the same way from `scripts/creatures/objects/<id>.py`. They have no model for the game. Work files are in `node_modules/.cache/creatures`; the large ones are deleted again. Everything is seeded: the same file gives the same creature.

## You need

- Blender 4.5 (`BLENDER` if it isn't in the usual place)
- A Python with `numpy`, `scipy`, `pillow` and `xatlas` (`PYTHON`)
- The npm packages `@gltf-transform/core`, `@gltf-transform/extensions` and `meshoptimizer`, which pack the model (`ART_NODE`, `~/moonhold-art` if it isn't set)

Both go in a folder outside the repository. **Don't add them to `package.json`:** the game doesn't need them, and a pull request that changes `pnpm-lock.yaml` isn't accepted.

```sh
python3 -m venv ~/moonhold-art && ~/moonhold-art/bin/pip install numpy scipy pillow xatlas
npm install --prefix ~/moonhold-art @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 meshoptimizer@1.3.0
export PYTHON=~/moonhold-art/bin/python ART_NODE=~/moonhold-art
```

Building several creatures at once is fine (`pnpm creatures <id> <id>`, three run side by side), but don't name the same one twice, and don't run two `pnpm art:cards` at the same time: they share a folder.

## The base model: a hard-edged low-poly block-in

The look starts here, not in the paint. Look at the bare form first (`bare=1`): it has to be good without any color.

![The bare models](images/bare-models.webp)

- **Few, large, flat faces with straight edges.** No smooth curves, no melting, no subdivision. A limb has 5 sides, a pot 8 or 9.
- **Irregular.** Every corner sits a little off (`rough`), and big bodies are cut from one block with uneven slices (`stone`). A regular grid looks like a computer made it.
- **Separate chunks that push into each other.** Don't join them: the painter inks where they meet.
- Only eyes, lenses and lamps are round.

```python
from kit.shape import *

def build(c):
    c.add("body", stone([(0.30, 0.45), (0.33, 0.53), (0.21, 0.84)], cuts=26, color=0xC42A3C,
                        flats=[((0, 0.6, 0.3), (0, 0.1, 1))]), mat="ceramic")       # (radius, height); a flat place for a window
    c.add("leg", block([(0, 0.5, 0, 0.05), (0.1, 0.3, 0, 0.06), (0.2, 0, 0, 0.005)], sides=5), mat="metal")   # x, y, z, half its width[, height]
    c.add("lid", turned([(0.19, 0.87), (0.18, 0.90), (0.07, 0.98)], sides=7), mat="metal", rough=0.12)
    c.add("wing", tiles(surface, rows), mat="painted", follow=((0.1, 0.8, 0.1), 0.6, 0.1), phase=0.2)
```

y is up, creatures face +z and stand on y = 0.

| Block | For |
|---|---|
| `stone` | The one big form: body, bell, shell. Irregular faces. No hollows |
| `block` | Limbs, necks, claws, spouts, handles |
| `turned` | Lids, rings, hoods: what a lathe would make, with flat sides |
| `plate`, `tiles`, `ribbon` | Feathers, armor, cloth, arms of a jelly: two halves with a ridge |
| `rock`, `crystal`, `box`, `ball` | Fists, gems, joints, eyes |

- **`c.mark`** lays one brush stroke by hand: shine on a glaze, light on a lens. Two to five for each main form.
- **`c.slant = 0`** for creatures that are seen from the side, so that neither side is painted in shadow.
- **`follow`** is (root, reach, amount): points further from the root trail further behind. Only for parts of the body: nothing floats around a creature.

## The painting, layer by layer

The recipe is that of a Blender painter ([CG Geek: Arcane style rendering in Blender](https://www.youtube.com/watch?v=EWHCjienXJ0)), who does it with the Ucupaint add-on and by hand. `texture.py` does each step by rule.

| In the video | Here |
|---|---|
| A low-poly model of separate rocks with sharp edges, subdivided only to bake | `block`, `stone` and `turned` make one. `planes()` finds its flat faces and the edges between them |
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
| File | 120 KB | 60 to 90 KB |
| Points | 6,000 | 1,500 to 3,000 |
| Height | 1.46 | 1.0 to 1.4 |

`pnpm creatures:check` measures them, and `test/art.test.ts` fails above them. All assets together must stay under 20 MB. They were at 15 MB with 111 models on 2026-12-24.

## If something looks wrong

| You see | Because |
|---|---|
| Speckles, or no lines along edges | Loose points or torn seams in the copy that holds the paint. `add` welds it |
| Plates look black | They shade each other. Each part is painted in its own range: check `cavity` |
| It looks like a globe or a net | Too regular. Use `stone`, fewer sides, or more `rough` |
| An eye sinks into the body | Give it a flat place with `flats` |
| It looks washed out | Too many light colors. Start one step darker: light is added by the painter |
| Hollow plates | Something inside pokes through. Lift the surface or shrink the body |
| Lamps are white | Lower `glow` and pick a more saturated color |
