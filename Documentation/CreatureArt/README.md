# Creature art

How the game's creatures get their look, from the concept sheet to the match table. This folder is the truth about creatures. For everything else (arena, café, effects, cards as pictures) see [Documentation/ArtDirection](../ArtDirection/README.md).

![The concept sheet above, the game below](images/golden-next-to-sheet.webp)

**Where we are:** all creatures, Tricks, Gear and energy cards are made this way. [The status of each](CREATURE_MIGRATION_STATUS.md)

| To do this | Read |
|---|---|
| Understand the look | [Style guide](CREATURE_ART_STYLE_GUIDE.md), [golden creatures](GOLDEN_CREATURES.md) |
| Build a creature | [Pipeline](3D_ASSET_PIPELINE.md), [modeling standards](MODELING_STANDARDS.md), [materials](MATERIAL_LIBRARY.md) |
| Paint and unwrap | [Texture and UV guide](TEXTURE_AND_UV_GUIDE.md) |
| Make it move | [Motion guide](MOTION_GUIDE.md) |
| Put it on a card | [Cards](CARD_INTEGRATION.md) |
| Know when it's finished | [Quality checks](QUALITY_ASSURANCE.md) |
| Have an agent make a monster, Trick, Gear or energy card | [The prompts](CREATURE_PROMPT.md) |
| Know why it's done this way | [Research](RESEARCH_AND_REFERENCES.md), [experiments](EXPERIMENT_RESULTS.md) |
| See what was there before | [Audit](EXISTING_ASSET_AUDIT.md) |

![Every creature in the game](images/all-creatures.webp)

## In short

```sh
export PYTHON=~/moonhold-art/bin/python ART_NODE=~/moonhold-art    # set up once: 3D_ASSET_PIPELINE.md, "You need"
pnpm creatures vitrix-heron                    # sculpt, paint and pack: about 14 seconds for three at once
pnpm creatures:check                           # measure all of them
sh scripts/creatures/look.sh out.png 30 vitrix-heron
node scripts/art/gallery/shoot.mjs out.png "view=sheet&ids=vitrix-heron" 1500 860
pnpm art:cards vitrix-heron                    # repaint the card
```
