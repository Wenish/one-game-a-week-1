# Card illustration guide

A card's picture is a small painting of the creature at home. It's dark, has one clear light, and still reads when the
card is 126 pixels wide in a hand.

![Cards at the largest size](images/golden-cards.webp)
![The same at the size they have in the hand](images/cards-in-hand.webp)

## Not a screenshot

The picture starts from the same sculpture as the table, so they're surely the same creature. Everything else is its own:

| | On the table | On the card |
|---|---|---|
| Form | blocks | the same blocks with many points, so the paint is finer |
| Skin | the painted shader | cracks with heat, moss, stardust or light spots, by planet; fur relief; light under the skin |
| Place | the arena | its planet's ground, and more things the rarer the card is |
| Sky | the nebula | clouds, a moon or a ringed planet and a lit edge, seeded by the card's id |
| Light | real-time | area lights with bounces, a crown light in the accent color, depth of field |
| Surface | painted texture | the same paint, and a light brush over the whole picture |

## Simple commons, rich rares

A card has to read at a glance. So the world behind the figure has three steps, and each only adds things **at the sides and far behind**, never next to the figure's outline. Built from the creatures' blocks and painted by the same painter: `scripts/creatures/sets.py`.

![Common, uncommon and rare on each planet](images/card-worlds.webp)

| Step | Cards | Border | Picture and text | Ground | Sky | Foil |
|---|---|---|---|---|---|---|
| 1 | common | plain black | a straight line between them | a floor and two low stones | calm, one pale moon | none |
| 2 | uncommon | a silver line, and the planet's color around the picture | the picture fades into the text | four things that belong to the planet | clouds and stars | none |
| 3 | rare, super rare | rainbow metal; fine gold lines for super rares | nearly full art: the picture goes on behind the text, darker. Full art for super rares | ten things, crystals that glow, embers | a big world with rings behind the figure | faint around the figure, stronger towards the frame |

| Cindra | Vitrix | Mosshara | Nocthra | Café |
|---|---|---|---|---|
| spires of burnt rock | crystals | mushrooms | floating shards | mugs, jars and hanging lamps |

Under the name is only the type. Which planet a card is from has to show in its picture and colors. Name, type, labels and text all start at the same left edge (`LEFT` in `src/client/cardArt.ts`), never centered. Long texts get smaller, but always use the whole width.

## Make one

```sh
pnpm art:cards vitrix-m4 cindra-t2          # about 11 seconds each. All of them: 35 minutes
pnpm art:look out.png "view=cards&ids=vitrix-m4,cindra-t2&scale=1.5"
```

What happens:

1. **`pnpm creatures`** makes the painted creature and the set, if they aren't there yet. **`sculpt.ts --ply`** meshes creatures that aren't rebuilt yet, and the scenes of Tricks (`scripts/art/scenes.ts`).
2. **`paint.py`** (Blender) stands it in its set, turns it 13° to 29°, sets the three lights and renders 640 x 527 with 16 samples and a denoiser, with depth.
3. **`cards.py`** paints the sky behind it in flat patches (`sky()`), adds haze by depth, motes and bloom, rolls off the highlights (`film()`), goes over it with a Kuwahara brush, large strokes first and small ones where there's detail, then darkens the corners and pulls shadows to violet.

| Card | Files in `public/assets/cards/` |
|---|---|
| common, uncommon | `<id>.webp`, 480 x 396 |
| rare, super rare | `<id>.webp`, the figure cut out, 512 x 512; `<id>-z.webp`, how near each point is, 128 x 128; `<id>-back.webp`, the world, 360 x 499 |

## Composition

- The figure fills 83% of the height (88% if it's cut out), a little above the middle. The lower fifth fades into the text panel on uncommons, and is behind the name on rares.
- The top corners hold the cost and the Power, 50 pixels each. No eyes, hands or lights there.
- The brightest spot is on the figure or directly behind its head.
- Big dark shapes at the edges, detail in the middle.
- A Trick shows **the moment it happens**, with a thing you can name: a teapot pouring stars, not an abstract swirl.

## Planets

| | Sky | Edge light | Haze | Motes |
|---|---|---|---|---|
| Cindra | `#180A18` to `#7A2438` | `#FF7A3C` | `#5A1E34` | embers |
| Vitrix | `#0A1030` to `#24489A` | `#40E5D0` | `#1C3A78` | bubbles |
| Mosshara | `#0A1420` to `#1F5A52` | `#B4FF6A` | `#1E4A44` | pollen |
| Nocthra | `#0E0820` to `#4A2488` | `#FF4FAD` | `#34205E` | stardust |
| Café | `#180E1E` to `#6A3440` | `#FFB45E` | `#4A2838` | dust in lamplight |

## Cards that follow someone's picture

Three cards were made after pictures from the community, the first two after paintings, and have to be recognized as them:

| Deathskull in Space Wood | Dose of Insanity | Deny |
|---|---|---|
| ![Deathskull in Space Wood](images/card-deathskull.webp) | ![Dose of Insanity](images/card-dose.webp) | ![Deny](images/card-deny.webp) |
| a black skull drawn in wobbly strokes of pale bone; cracks; tall eyes with lids and ringed pupils; a nose of stacked arches; two rows of gray teeth; a red sky, bare black trees, a green and yellow floor | a tall leaning purple cone of a head with pink lines; a hand pouring a pink flask into its tip; a torn ceiling of white, gray and yellow paint; orange feather brows, shut eyes with long gold tears; yellow teeth in a black mouth; blue curls below | an astronaut with a smirk behind the visor, one large palm held up against spells that break on a green barrier |

`scripts/art/originals.py` redraws them stroke by stroke, in the pixels of the picture, then lights the relief
of the paint with the same three lights as every other card. The pictures themselves aren't in the repository.

- **What's fixed:** the shapes, their proportions and the painting's own colors. This is the one place where the palette gives way.
- **What's ours:** the light, the space behind, and the depth between layers.
- **Light that moves stays in the shader.** Deny's spells, hexagons and moons are drawn by its `scene()` in `foil.ts`, and `ALIVE` says how strongly such light shows over the painting: 0.34, and 0.9 for Deny. `FOIL` does the same for the foil pattern.
- `pnpm art:cards` knows these three and never overwrites them with the ordinary way.
- For another one: put the photo in a graphics program, read the coordinates of the main outlines, and write them as `shape`, `stroke` and `oval`. Start with the five things people would name if asked what's in the picture.

## Correct and incorrect

| Correct | Incorrect |
|---|---|
| the creature is brighter than its world by about two steps | figure and ground in the same value |
| one accent color per picture | cyan, pink, amber and lime all glowing |
| lights as soft bodies with a hot middle | hard white hexagons (glowing `gem`s used to look like this) |
| an arrow or a flame that glows all along | glow only at the tip: that's for horns and feathers |
| a scene you can describe in five words | symbols floating in space |
