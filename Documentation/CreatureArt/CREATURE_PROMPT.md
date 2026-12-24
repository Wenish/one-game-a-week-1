# A prompt for one creature

Copy this, fill in the first lines and give it to an agent that has this repo, Blender and a Python with numpy, scipy, pillow and xatlas.

---

Make the model and card of one creature for Moonhold Café.

- **Card id:** `<planet>-<id>` (already in `src/shared/cards.ts`)
- **Idea:** `<one sentence: an animal and a thing in one body, something cute, or plain cool sci-fi>`
- **What its card does:** `<effect>`

Read first: `Documentation/CreatureArt/CREATURE_ART_STYLE_GUIDE.md`, `MODELING_STANDARDS.md`, then `scripts/creatures/roster/vitrix-heron.py` (golden) and `cafe-m2.py` (simple) as examples, and the functions in `scripts/creatures/kit/shape.py` and `anatomy.py`.

1. Look at photos of what it's made of: `$PYTHON scripts/creatures/reference.py out.jpg "<animal>" "<thing>"`. For form only.
2. Write `scripts/creatures/roster/<id>.py`. Hard-edged low-poly blocks, few large flat faces, one idea, a clear black shape, y up, looking along +z, feet on 0, about 1.2 tall. Colors one step darker than you want them.
3. Build and look: `sh scripts/creatures/look.sh out.png 30 <id>`. Open the picture. Compare it with the golden creatures.
4. Fix what is weak and look again, two or three times: the silhouette, how head and legs are attached, eyes that sink in, anything like gravel, anything floating.
5. Look at it as bare clay and on the table (commands in `QUALITY_ASSURANCE.md`).
6. `pnpm creatures:check`, then `pnpm art:cards <id>`, and look at the card.
7. Add its line to `CREATURE_MIGRATION_STATUS.md`.

Never: rings, gems, smoke or anything else around the creature. Added angry brows. Smooth or melted forms. Art, characters or logos of others.

Finished means: you have seen it from two sides, bare, on the table and on its card, and would put it next to the Telescope Heron.
