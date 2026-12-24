# Lighting and rendering

Presets are in `src/client/lights.ts`. Use `light(root, PRESET)`; don't create lights in a scene by hand.

| Preset | For | Key | Front | Pink (left) | Cyan (right) | Sky / ground / strength |
|---|---|---|---|---|---|---|
| `MATCH` | everything on the arena | spot `#E4D8FF` 78, from (-0.5, 4.2, 0.9), cone 44°, **the only shadow** | `#FFD9EC` 1.1 | point 9, reach 5 | point 8, reach 5 | `#8A7FD0` / `#5A2458` / 0.6 |
| `SHOWCASE` | judging one creature or thing | none | `#F0E2FF` 2.3 | from the side, 2.1 | from the side, 1.7 | the same / 0.55 |
| `CAFE` | the walkable room | sun `#E0CCFF` 1.75 with shadows over 17 units | none | point 17, reach 8 | point 15, reach 8 | as in the match, plus amber lamps 15 and 5 at the counters |

Two more presets live with the tools that use them:

| Preset | File | Light |
|---|---|---|
| Card artwork | `lights()` in `scripts/art/paint.py` | area lights: key 82 W from the upper left in the planet's own color, pink `#FF3F9E` 150 W and cyan `#2FE0D8` 130 W from behind, a crown light in the accent color 80 W, fill 26 W |
| Arena bake | `scripts/art/arena.py` | the neon strips and crystals themselves, a soft violet key and the nebula |

**Interface previews** (a card held up, a booster, the collection) are 2D and have no lights. Creatures only appear
there as paintings, which bring their light with them.

![A creature in the showcase light](images/golden-assets.webp)

## Rules

1. The key is cool. Warmth comes from amber lamps and from creatures, never from the key.
2. Pink is left, cyan is right. In the match this is also whose side it is, seen from your chair.
3. One light throws shadows. A second shadow map costs more than it gives.
4. Every light has a reason you could point at. If you can't name the lamp, remove it.
5. Lights that move or flash (finisher, Deathskull) start and end at 0 and never exceed the key.

## The frame, step by step

1. The sky dome: painted picture, plus stars from a shader so they stay sharp. Not lit.
2. The arena: `arena-color.webp` is paint times baked light; `arena-glow.webp` is neon and the light it throws. Real lights add only what moves.
3. Creatures and props, with the shadow of the key (`shadowQuality: "medium"`).
4. Halos, motes and bubbles, blended.
5. `BloomEffect({ intensity: 0.7, radius: 0.62 })`, once.
6. The interface, on top and untouched by bloom.

The canvas has 4x antialiasing. There is no color grading pass: the grade is in the materials, which costs nothing and
keeps the interface's colors exact.

## Performance

| | |
|---|---|
| Points per creature | 3,000 to 17,000 (the limit in `test/art.test.ts`) |
| Draw calls per creature | 1 (5 to 30 before) |
| Real lights in the match | 4, of which 1 with shadows |
| Extra passes | bloom only, as before |
| Textures | 5 for the world, one small picture per card, loaded when a card is first shown |

If frames are slow: first fewer points (`CELLS` in `sculpt.ts`), then a smaller `arena-*.webp`. Shader cost is
dominated by the noise in `brushStrokes()`, so don't call it more than once per pixel.

| Correct | Incorrect |
|---|---|
| brighten a creature by its color or finish | add a light for one creature |
| bake light that never moves | a point light per neon strip |
| raise one lamp's glow from 1.5 to 1.8 | raise the bloom: every other light in the game changes with it |
