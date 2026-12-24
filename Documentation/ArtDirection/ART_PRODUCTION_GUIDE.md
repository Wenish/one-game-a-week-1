# Art production guide

How to make or change each kind of asset, from nothing to committed. Read the [bible](ART_DIRECTION_BIBLE.md) first:
this guide says how, not what.

## Setup

| Needed for | Tool |
|---|---|
| playing, building, testing | Node and pnpm only. All art is committed |
| creatures, props, café furniture | the same: the sculptor is TypeScript |
| pictures of the review room | Chrome, or Chromium at `/opt/pw-browsers/chromium` |
| card paintings, the arena | Blender 4.2 or later (made with 4.5.3), Cycles on the CPU |
| card paintings, sky, floor, font | Python 3.11 or later with `numpy`, `scipy`, `pillow` (font: also `fonttools`, `brotli`) |

```sh
python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow    # outside the repository, or don't commit it
export PYTHON=$PWD/.venv/bin/python BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
```

Without Blender as a program, its Python package works too: `uv run --python 3.13 --with bpy scripts/art/arena.py -- ...`.

## The flow

```
parts.ts ──┬─ sculpt.ts ─────────────► models.bin ─► the table, the café
scenes.ts ─┤
           └─ sculpt.ts --ply ─► paint.py ─► cards.py ─► assets/cards/*.webp
pictures ────────────────────► originals.py ──────────► the three cards made after one
arena.py ─► finish.py arena ─► arena.glb, arena-color.webp, arena-glow.webp
finish.py sky | rings | floor ─► sky.webp, rings.webp, cafe-floor.webp
font.py ─► assets/font/
```

Every arrow is repeatable: all randomness is seeded by the asset's id.

## A new monster or Gear

1. Add the card to `src/shared/` as the game's rules need it.
2. Add its parts to `MODELS` in `src/client/parts.ts` ([CREATURE_DESIGN_GUIDE.md](CREATURE_DESIGN_GUIDE.md)).
3. `pnpm art:models`
4. `pnpm art:look out.png "view=showcase&ids=<id>&across=1"`, then the same with `turn=205` for its back.
5. `pnpm art:look out.png "view=table&ids=<id>,vitrix-heron,cindra-m6,nocthra-m4"`
6. `pnpm art:check`
7. `pnpm art:cards <id>`, then `pnpm art:look out.png "view=cards&ids=<id>&scale=0.42"`
8. `pnpm typecheck && pnpm test && pnpm smoke`

## A new Trick or energy card

The same without 3 to 5. The scene goes into `SCENES` in `scripts/art/scenes.ts`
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
| a palette color | `PALETTE` in `style.ts`; also the page's first colors in `index.html` | `art:models`; `art:cards` if creatures change |
| how strong neon edges are | `rim` in `FINISHES` | `art:models` |
| the brush | `brushStrokes`, `brushed` in `artDirection.ts` | nothing |
| light on the table | `MATCH` in `lights.ts` | nothing |
| light on cards | `lights()` in `paint.py` | `art:cards` (80 minutes for all) |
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
