# Prompts for one creature or one card

Copy one, fill in the first lines and give it to an agent that has this repo, Blender and the Python and npm packages from ["You need"](3D_ASSET_PIPELINE.md#you-need).

## A monster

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
7. Add its line to `CREATURE_MIGRATION_STATUS.md`, and run `pnpm test`.

Never: rings, gems, smoke or anything else around the creature. Added angry brows. Smooth or melted forms. Art, characters or logos of others.

Finished means: you have seen it from two sides, bare, on the table and on its card, and would put it next to the Telescope Heron.

## A Trick, Gear or energy card

These only exist as a picture, so there's no model for the game and no limit on points.

> Make the picture of one card for Moonhold Café.
>
> - **Card id:** `<planet>-<id>` (already in `src/shared/cards.ts`)
> - **What it does:** `<effect>`
> - **Idea:** `<the thing, at the moment it does that: a lamp that falls asleep, a teapot that pours stars>`
>
> Read first: `Documentation/CreatureArt/CREATURE_ART_STYLE_GUIDE.md` and `MODELING_STANDARDS.md`, then the examples
> `scripts/creatures/objects/mosshara-acorn.py` (Gear), `mosshara-regrow.py` and `cindra-chain.py` (Tricks), and
> the functions in `scripts/creatures/kit/shape.py` and `anatomy.py`.
>
> 1. Write `scripts/creatures/objects/<id>.py`: the same blocks, colors and rules as for a creature, about 1.2 tall, standing on 0.
> 2. One thing, large. Two or three small ones may tell what happens to it. Gear is shown by itself, without anybody wearing it.
> 3. Here, unlike on creatures, small things may hang in the air if they are the effect: drops, sparks, petals. Few and large, close to the thing.
> 4. `pnpm art:cards <id>`, then `pnpm art:look out.png "view=cards&ids=<id>,mosshara-acorn,cindra-chain"`. Open the picture. Can you say what it is, and guess what it does, without reading?
> 5. Fix it and look again, two or three times. `CARD_INTEGRATION.md` says what to do if the angle is bad.
> 6. A rare or super rare one needs a world in `src/client/foil.ts` too. Then run `pnpm test`.

An **energy card** is one line: `planet(c, "<planet>", <1 to 4>)` from `kit/planets.py`. A new planet needs its colors and what grows on it there, a set in `scripts/creatures/sets.py`, and its light in `WORLDS` in `scripts/art/paint.py`.
