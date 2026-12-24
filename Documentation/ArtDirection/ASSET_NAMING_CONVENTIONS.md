# Asset naming conventions

Names come from ids in the code. A file whose name can't be derived from an id will be missed by a tool.

## Ids

| Kind | Pattern | Example |
|---|---|---|
| Card | `<planet>-<name>`, `cafe-<name>` for cards without a color | `vitrix-heron`, `cafe-dose` |
| 1st century cards | `<planet>-m<n>` monster, `-t<n>` Trick, `-g` Gear | `cindra-m6`, `cindra-t2`, `cindra-g` |
| Energy card | `<planet>-e<1 to 4>`, by rarity | `nocthra-e4` |
| Thing on the table | `prop-<name>` | `prop-moon` |
| Thing in the café | `room-<name>` | `room-expert` |
| Spaceship | `ship-<n>` | `ship-2` |
| Deathskull's entrance | `swarm-<name>` | `swarm-jaw` |

Planets are `cindra`, `vitrix`, `mosshara`, `nocthra`. Ids of cards are saved in players' collections: **never rename one.**

## Files

| File | From | Made by |
|---|---|---|
| `public/assets/creatures/<id>.glb` | one creature | `pnpm creatures` |
| `public/assets/models.bin` | things on the table and in the café | `sculpt.ts` |
| `public/assets/cards/<id>.webp` | the picture, or a rare's figure | `cards.py`, `originals.py` |
| `public/assets/cards/<id>-z.webp` | how near a rare's figure is | the same |
| `public/assets/cards/<id>-back.webp` | the world behind a rare | the same |
| `public/assets/arena.glb`, `arena-color.webp`, `arena-glow.webp` | the arena | `arena.py`, `finish.py` |
| `public/assets/sky.webp`, `rings.webp`, `cafe-floor.webp` | the world | `finish.py` |
| `public/assets/font/alegreya-sans-<weight>.woff2` | the font | `font.py` |
| `Documentation/ArtDirection/images/<what>.webp` | pictures for these documents | `art:look`, `art:states` |

- Lower case, words joined by `-`. The part after the last `-` says what the picture is for (`-color`, `-glow`, `-z`, `-back`).
- WebP for pictures (quality 78 to 86), GLB for meshes from Blender, WOFF2 for fonts.
- Links to assets are relative: `assets/x.webp`, never `/assets/x.webp`.
- No versions or dates in names. Git remembers.

## In code

- Colors: `PALETTE` for the world, `COLORS` for the interface. Name them by role (`lamp`, `teal`), never by look (`lightOrange2`).
- Finishes: one lower-case word for a substance (`ceramic`), never for a thing (`kettle`).
- Shader bits: `cosmic<Name>`.
- Light presets: upper case, by situation (`MATCH`).
