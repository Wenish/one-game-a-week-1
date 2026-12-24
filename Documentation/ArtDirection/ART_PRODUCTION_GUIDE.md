# Art production guide

How to make or change each kind of asset, from nothing to committed. Read the [bible](ART_DIRECTION_BIBLE.md) first:
this guide says how, not what.

## Setup

| Needed for | Tool |
|---|---|
| playing, building, testing | Node and pnpm only. All art is committed |
| props, café furniture | the same: the sculptor is TypeScript |
| pictures of the review room | Chrome, or Chromium at `/opt/pw-browsers/chromium` |
| creatures, card paintings, the arena | Blender 4.2 or later (made with 4.5.3), Cycles on the CPU |
| creatures, card paintings, sky, floor, font | Python 3.11 or later with `numpy`, `scipy`, `pillow` (creatures: also `xatlas`; font: also `fonttools`, `brotli`) |
| creatures | three npm packages that pack the model, installed outside the repository: ["You need"](../CreatureArt/3D_ASSET_PIPELINE.md#you-need) |

```sh
python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow xatlas    # outside the repository, or don't commit it
export PYTHON=$PWD/.venv/bin/python BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
```

Without Blender as a program, its Python package works too: `uv run --python 3.13 --with bpy scripts/art/arena.py -- ...`.

## The flow

```
creatures/roster/<id>.py ──┬─ pnpm creatures ─► assets/creatures/<id>.glb ─► the table, the café
creatures/objects/<id>.py ─┤
creatures/roster/set-*.py ─┴─ a finer version ─► paint.py ─► cards.py ─► assets/cards/*.webp
pictures ────────────────────► originals.py ──────────► the three cards made after one
parts.ts, cafeParts.ts ─► sculpt.ts ─► models.bin ─► things on the table, the café
arena.py ─► finish.py arena ─► arena.glb, arena-color.webp, arena-glow.webp
finish.py sky | rings | floor ─► sky.webp, rings.webp, cafe-floor.webp
font.py ─► assets/font/
```

Every arrow is repeatable: all randomness is seeded by the asset's id.

## A new monster

1. Add the card to `src/shared/` as the game's rules need it.
2. Write `scripts/creatures/roster/<id>.py` ([CREATURE_PROMPT.md](../CreatureArt/CREATURE_PROMPT.md) is the short version of all rules).
3. `pnpm creatures <id>`, then `scripts/creatures/look.sh` for its front, back, clay and size on the table.
4. `pnpm creatures:check`
5. `pnpm art:cards <id>`, then `pnpm art:look out.png "view=cards&ids=<id>&scale=0.42"`
6. `pnpm typecheck && pnpm test && pnpm smoke`

## A new Trick, Gear or energy card

The same with `scripts/creatures/objects/<id>.py` and without 3 and 4: it only exists as a picture
([CARD_ILLUSTRATION_GUIDE.md](CARD_ILLUSTRATION_GUIDE.md)).

## A new rare or super rare

As above, plus its world and foil in `src/client/foil.ts`. The painter makes three files for it, so the figure can stand
in front of its world. Update the table in `GAME.md`.

## A new café object

1. Parts in `src/client/cafeParts.ts`, listed in `ROOM_PROPS` as `room-<name>`.
2. Place it in `src/client/lobby.ts` with `buildModel("room-<name>")`.
3. If guests can bump into it, its place belongs in `src/shared/lobby.ts`.
4. `pnpm art:models`, then `pnpm art:look out.png "view=lobby"`.

## Changing the whole game's look

| To change | Edit | Then run |
|---|---|---|
| a palette color | `PALETTE` in `style.ts`; also the page's first colors in `index.html` | `art:models`, `creatures` and `art:cards` |
| how strong neon edges are | `rim` in `FINISHES` | `art:models` |
| the brush | `brushStrokes`, `brushed` in `artDirection.ts` | nothing |
| light on the table | `MATCH` in `lights.ts` | nothing |
| light on cards | `lights()` in `paint.py` | `art:cards` (35 minutes for all) |
| how painterly cards are | `brush()` in `cards.py` | `cards.py` alone, on the renders kept in `node_modules/.cache/cards` (3 minutes) |

Change one number, look, then change the next. Always compare with the pictures in `images/`.

## Prompts for an image generator

None was used, and the project doesn't need one. If someone brings one in for a sketch, this describes the style:

> dark painterly cosmic fantasy illustration, [creature] in [planet's place], one cool key light from the upper left,
> magenta rim light from the left, cyan rim light from the right, deep plum shadows, visible brush strokes, soft haze,
> small glowing details, centered with space above, calm lower third

Use the result as a reference, not as an asset: it won't match the creature on the table, and its license has to go into `CREDITS.md`.

## Before you commit

- [ ] Every step of [QUALITY_VALIDATION.md](QUALITY_VALIDATION.md)
- [ ] The script that made a file is committed with it
- [ ] `public/assets/` is under 20 MB (a test checks)
- [ ] `MIGRATION_STATUS.md` and `GAME.md` still tell the truth
