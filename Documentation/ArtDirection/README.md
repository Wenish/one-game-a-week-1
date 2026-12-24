# Art direction: Neon Cosmic Fantasy

The look of Moonhold Café and how to make more of it. A painted fantasy world in deep space: dark carved stone, creatures cut
into broad flat planes, and neon that is always a light source and never a decoration.

![A match, from the gameplay camera](images/after-table.webp)

| You want to | Read |
|---|---|
| know what belongs in this world and what doesn't | [ART_DIRECTION_BIBLE.md](ART_DIRECTION_BIBLE.md) |
| make or change any asset, step by step | [ART_PRODUCTION_GUIDE.md](ART_PRODUCTION_GUIDE.md) |
| make a monster, Gear, Trick or energy card | [CreatureArt/README.md](../CreatureArt/README.md) |
| build something for the table or the café from parts | [CREATURE_DESIGN_GUIDE.md](CREATURE_DESIGN_GUIDE.md) |
| paint a card | [CARD_ILLUSTRATION_GUIDE.md](CARD_ILLUSTRATION_GUIDE.md) |
| change the arena, the sky or the café | [ENVIRONMENT_ART_GUIDE.md](ENVIRONMENT_ART_GUIDE.md) |
| add an effect | [VFX_ART_GUIDE.md](VFX_ART_GUIDE.md) |
| pick a material, or change a shader | [MATERIAL_LIBRARY.md](MATERIAL_LIBRARY.md) |
| light something | [LIGHTING_AND_RENDERING.md](LIGHTING_AND_RENDERING.md) |
| see what "good" is | [GOLDEN_ASSETS.md](GOLDEN_ASSETS.md) |
| name a file | [ASSET_NAMING_CONVENTIONS.md](ASSET_NAMING_CONVENTIONS.md) |
| check your work | [QUALITY_VALIDATION.md](QUALITY_VALIDATION.md) |
| know what's done and what isn't | [MIGRATION_STATUS.md](MIGRATION_STATUS.md) |
| know what the game looked like before | [PROJECT_AUDIT.md](PROJECT_AUDIT.md) |

## The five rules

1. **65 / 25 / 10.** Two thirds of any picture is dark (`#11111F` to `#392444`), a quarter is mid-tone color, a tenth is neon.
2. **Neon is light.** Something glows because it's a lamp, an eye, a crystal, a flame or magic. Turn emission off and the picture must still work.
3. **Pink from the left, cyan from the right, a cool key above.** In the match, in the showcase and on every card.
4. **Cut, not inflated.** Creatures and rocks are built from a few large flat planes with crisp edges. Only eyes and lenses are round.
5. **Everything is painted.** Surfaces show brush strokes; shadows turn plum, never gray or black.

## Where it lives in the code

| What | File |
|---|---|
| Palette, finishes, the color grade (pure numbers, shared with the tools) | `src/client/style.ts` |
| Shaders: paint, sculpture, glow, halo, spark, shield, planet, stars | `src/client/artDirection.ts` |
| Light presets | `src/client/lights.ts` |
| Creatures, and the objects on Trick, Gear and energy cards | `scripts/creatures/roster/`, `scripts/creatures/objects/` |
| What things on the table are made of | `src/client/parts.ts` |
| What the café is made of | `src/client/cafeParts.ts` |
| Interface colors, type and panels | `src/client/theme.ts`, `src/client/widgets.ts` |
| Tools that make files in `public/assets/` | `scripts/art/` |

## Commands

```sh
pnpm creatures vitrix-m4        # builds one creature, or with no id all -> public/assets/creatures
pnpm creatures:check            # measures them against the limits
pnpm art:models                 # sculpts what stands on the table and in the café -> public/assets/models.bin
pnpm art:cards vitrix-m4        # paints one card, or with no id the whole deck -> public/assets/cards
pnpm art:look out.png "view=showcase&ids=vitrix-m4"     # a picture from the review room
pnpm art:states .smoke/states   # plays the real game in two browsers and takes a picture of each screen
```

`art:cards` needs Blender 4.2 or later (`BLENDER=/path/to/blender`) and a Python with numpy, scipy and pillow
(`PYTHON=/path/to/python`). Nobody needs either to run, build or test the game.
