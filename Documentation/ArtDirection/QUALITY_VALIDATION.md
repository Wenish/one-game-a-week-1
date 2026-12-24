# Quality validation

Three layers: numbers a script can check, pictures you have to look at, and the game itself.

## 1. Numbers

```sh
pnpm art:check          # what's out of range, then the lowest, the median and the highest of all
pnpm art:check --all    # every sculpture
```

| Measure | Range | It means | If it's off |
|---|---|---|---|
| `brightness` | 0.12 to 0.65 | how light the paint is, before any lamp | don't darken by hand; pick another color and let `grade()` do it |
| `saturation` | 0.16 to 0.90 | gray to pure | one gray part is fine, a gray creature isn't |
| `glow` | 0 to 0.30 | the share of the surface that gives light | make lamps smaller, not dimmer. Fire and ghosts may be near the limit |
| `facets` | 0 to 14° | the angle between the mesh and the surface it stands for. Low-poly models have 20 or more | add the id to `FINER` in `sculpt.ts` |
| `height` | 0.40 to 1.75 | above its base, in units | it stands out of its circle, or hides the one behind it |
| `width` | 0.30 to 2.00 | | wings may be wide, bodies not |
| `silhouette` | 0.16 to 0.86 | how much of its box the front view fills | below: sticks. Above: a brick |
| `points` | 500 to 17,000 | | `test/art.test.ts` fails above 17,000 |

A range is a question, not a verdict, but all 101 are inside today, so a new name in the list is worth a look
([MIGRATION_STATUS.md](MIGRATION_STATUS.md)).

`pnpm test` also fails if a monster has no sculpture, a card has no painting, a sculpture is broken, or
`public/assets/` reaches 20 MB. So a new card can't be forgotten.

## 2. Pictures

The review room (`scripts/art/gallery/`) uses the game's own scene, lights and cards, without a server.

| Scene | Command after `pnpm art:look out.png` | Look for |
|---|---|---|
| Creature | `"view=showcase&ids=<id>&across=1"` | form, seams, material, face |
| Back | `"view=showcase&ids=<id>&across=1&turn=205"` | nothing forgotten |
| All monsters | `"view=showcase&ids=monsters&across=14" 2400 1300` | does one stand out for the wrong reason? |
| Gameplay camera | `"view=table&ids=<id>,vitrix-heron,cindra-m6,nocthra-m4"` | readable in half a second? whose is it? |
| Card, large | `"view=cards&ids=<id>&scale=1.5"` | brushwork, light, corners free |
| Card, in the hand | `"view=cards&ids=<id>&scale=0.42" 400 200` | still the same creature? |
| Café | `"view=lobby"` | |
| Effect | `"view=table&fx=defeat&after=0.9"` | see [VFX_ART_GUIDE.md](VFX_ART_GUIDE.md) |

Several at once are quicker: give four arguments for each, `<file> "<query>" <width> <height>`.

## 3. The game

```sh
pnpm art:states .smoke/states            # both parts, about 2 minutes
pnpm art:states .smoke/states cafe       # loading, café, collection, a card, account, cashier, boosters, sound
pnpm art:states .smoke/states match      # two players, four rounds, from both sides
```

It plays with two browsers against a server of its own, with a temporary database, and lists errors on the pages.
Then `pnpm typecheck`, `pnpm test`, `pnpm smoke`, and look at `.smoke/screenshot.png`.

What the screens should look like:

![Café, collection, a card, cashier, boosters, an opened booster](images/screens-cafe.webp)
![Two matches, a held card, loading, account, sound](images/screens-match.webp)

## Checklist for a visual regression

Compare with the pictures in `images/`.

**Match** ([picture](images/after-table.webp))
- [ ] near edge cyan, far edge pink, for both players
- [ ] both moons have craters and a ring in their holder's color
- [ ] every monster stands on the stone, casts a shadow and can be told from its neighbour
- [ ] Power numbers aren't covered
- [ ] spent energy planets are dark, ready ones lit
- [ ] the hand is readable against the arena

**Cards** ([picture](images/after-cards.webp))
- [ ] no empty picture, no picture of another card
- [ ] text in Alegreya Sans, digits all on one line
- [ ] rare cards lean and shimmer, with the figure in front of its world
- [ ] worn and graded cards show it

**Café** ([picture](images/after-lobby.webp))
- [ ] guests have smooth faces and different hats
- [ ] the counter is the warmest place
- [ ] ships pass outside the window

**Interface**
- [ ] one amber button per screen
- [ ] panels are dark with a thin violet edge
- [ ] nothing moved compared with before

**Effects** ([picture](images/effects.webp))
- [ ] sparks are soft, no small solids
- [ ] after an effect nothing stays behind

**Performance**
- [ ] a full table is as smooth as an empty one
- [ ] the first match starts without a long pause

## Is it art-directed? Five questions

1. Two thirds dark?
2. Does it work without emission?
3. Pink left, cyan right?
4. Can you see a brush?
5. Would it look at home in the [reference scene](images/after-table.webp)?

| Passes | Fails |
|---|---|
| ![](images/after-table.webp) | ![](images/before-table.webp) |
| painted stone, light with a source, forms that flow | flat colors, facets, bright strips that light nothing |
