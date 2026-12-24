# Creature art

How the game's creatures get their look, from the concept sheet to the match table. This folder is the truth about creatures. For everything else (arena, café, effects, cards as pictures) see [Documentation/ArtDirection](../ArtDirection/README.md).

![The concept sheet above, the game below](images/golden-next-to-sheet.webp)

**Where we are:** three golden creatures are finished and wait for approval. [The status of all 109](CREATURE_MIGRATION_STATUS.md)

| To do this | Read |
|---|---|
| Understand the look | [Style guide](CREATURE_ART_STYLE_GUIDE.md), [golden creatures](GOLDEN_CREATURES.md) |
| Build a creature | [Pipeline](3D_ASSET_PIPELINE.md), [materials](MATERIAL_LIBRARY.md) |
| Know why it's done this way | [Research](RESEARCH_AND_REFERENCES.md), [experiments](EXPERIMENT_RESULTS.md) |
| See what was there before | [Audit](EXISTING_ASSET_AUDIT.md) |

Written once the golden creatures are approved, because their rules follow from that: modeling standards, texture and UV guide, rigging and animation guide, card integration, quality assurance, and the standalone prompt for making a creature.

## In short

```sh
export PYTHON=<a Python with numpy, scipy, pillow and xatlas>
pnpm creatures vitrix-heron                    # sculpt, paint and pack: about 14 seconds for three at once
pnpm creatures:check                           # measure all of them
sh scripts/creatures/look.sh out.png 30 vitrix-heron
node scripts/art/gallery/shoot.mjs out.png "view=sheet&ids=vitrix-heron" 1500 860
pnpm art:cards vitrix-heron                    # repaint the card
```
