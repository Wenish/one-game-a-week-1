# Cards

A card shows the same sculpture as the table, finer and in a world of its planet. Nothing is drawn twice.

```sh
pnpm art:cards vitrix-heron cindra-t2     # any ids, about 12 seconds each
```

1. `make.mjs --only card` sculpts the figure again and paints it with every point. Tricks, Gear and energy come from `scripts/creatures/objects/`.
2. `scripts/creatures/sets.py` builds the world behind it, in the same hewn and painted blocks. Its files are kept; figures are deleted because they're 10 to 30 MB each.
3. `scripts/art/paint.py` fits the camera to the figure, turns it a little and renders both. `TURNS` holds who has a best side.
4. `scripts/art/cards.py` adds sky, haze and brushwork, and writes `public/assets/cards/`.
5. `src/client/cardArt.ts` puts frame, text and picture together, `foil.ts` the moving light of rare ones.

## Fancier by rarity

| | Picture | Frame | World |
|---|---|---|---|
| Common | ends in a hard edge above the text | plain black | step 1: ground and a shape or two |
| Uncommon | fades into the text | silver line | step 2 |
| Rare | nearly the whole card | rainbow metal, faint foil | step 3, with its own moving world |
| Super rare | the whole card | gold lines | step 3 |

A card has to be read in a second. If a picture fights the text, take something out of the world, not out of the figure.

## Texts

All text is left-aligned. Under the name stands only the type, in the planet's color. No dots as separators, and no label for what the picture shows already.

## If a card looks wrong

| You see | Do |
|---|---|
| The face is hidden or turned away | give it an angle in `TURNS` in `paint.py`: 0.2 to 0.4 to either side. Without one it's chance |
| Something covers the eyes from above, like the brim of a hat | lift it in the model: the camera looks down a little |
| A tall thin part makes everything else tiny | shorten it. The figure is fitted by its height |
| It disappears in the world behind it | one lighter main color in the model, not a brighter world |
| The top corners cover something important | cost and Power stand there: lean it to one side |

## A new card

1. Its rules in `src/shared/cards.ts` and `rules.ts`, with a test.
2. Its file in `roster/` (monsters) or `objects/` (the rest).
3. `pnpm creatures <id>` (only monsters), then `pnpm art:cards <id>`.
4. A rare one needs a world in `foil.ts`: its own, or one of the others in the list at the end of `WORLDS`.

[Prompts for both kinds](CREATURE_PROMPT.md) can be given to an agent as they are. A card's name may change later, its id never: players' collections are saved by it.

`cindra-skull`, `cafe-dose` and `mosshara-deny` are drawings by people of the community. `originals.py` cuts them out, and nobody repaints them.
