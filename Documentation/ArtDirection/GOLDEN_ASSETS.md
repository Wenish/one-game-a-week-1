# Golden assets

Five assets that set the standard. Everything else is compared with them. They were made first, in the game's own
renderer, and the rules in these documents were written from what worked.

![Storm Jelly, Rocket Kettle and Telescope Heron](images/golden-assets.webp)

Take this picture again with:

```sh
pnpm art:look out.png "view=showcase&ids=vitrix-m4,cindra-g,vitrix-heron&across=3&up=12" 1500 640
```

## 1. Storm Jelly (`vitrix-m4`): clear flesh and light inside

| Before | After |
|---|---|
| a blue icosphere with six spikes | a dark clear bell with a storm in it |

- **Teaches:** `jelly`, thin glowing lines, melting many parts into one.
- The bell is two ellipsoids. Fourteen small balls along its rim melt into a frill, with a light in every second fold.
- Lightning is six `strand`s laid on the bell's surface, 0.026 thick at the crown and 0.010 at the end, each with one violet branch. Thin lines at a glow of 1.7 look brighter than a broad area at 1.0.
- Seven long arms curl with different phases, so no two hang alike.
- **Why it's good:** about 80% of it is dark blue. You see the light because of the dark.

## 2. Rocket Kettle (`cindra-g`): hard materials

- **Teaches:** `ceramic` against `metal`, and warmth with a source.
- One idea, told three ways: a kettle's body, a porthole, engines for feet.
- The glaze is red with a strong highlight. Dark iron and brass divide it into bands. A row of 12 rivets gives the scale.
- Light comes from three places you can name: the lamp on the lid, the fire behind the porthole, the flames.
- Flames are two cones, one in the other: pink-red at 1.3 outside, amber at 2.2 inside.

## 3. Telescope Heron (`vitrix-heron`): layers and long lines

- **Teaches:** thin limbs, feathers of `cloth`, brass, one focal point.
- The neck is a `strand` of `skin` through five points, so it bends like a neck and not like a pipe.
- Wings are three rows of feathers. Each row is shorter and lighter than the one under it.
- The lens is the brightest thing. The beak points to it, the crest points away from it. Everything else stays matte.
- It's meshed at 60 cells instead of 42, because its legs are thin (`FINER` in `sculpt.ts`).

## 4. The arena

![The arena](images/after-table.webp)

- **Teaches:** neon that lights stone, and a background that stays behind.
- The strips are 0.03 wide, but the stone glows 0.3 around them, because the light is baked and not only bloomed.
- Slabs have cracks and worn edges in violet, so the dark is never empty.
- Rock and crystals frame it. The brightest sky is behind the far edge.

## 5. The cards

![Three finished cards](images/golden-cards.webp)

- **Teaches:** composition around text, one accent per planet, brushwork.
- Storm Jelly hovers over wet glass that mirrors it. The heron stands in rings of light among crystals. The kettle takes off from cracked rock.
- The two artists' cards, Deathskull and Dose of Insanity, are the standard for work after someone's picture ([CARD_ILLUSTRATION_GUIDE.md](CARD_ILLUSTRATION_GUIDE.md)).

## Using them

Put your new asset next to the one it's most like, and ask:

1. Is mine as dark?
2. Does it have as few lights, and does each have a reason?
3. Would I notice it first? If yes, it's too loud. If I can't find it, it has no silhouette.
4. Does it have a surface you could touch, or is it one smooth color?

If a golden asset has to change, change it first and everything else after.
