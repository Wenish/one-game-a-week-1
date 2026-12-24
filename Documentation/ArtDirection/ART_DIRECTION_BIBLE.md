# Art direction bible

**Neon Cosmic Fantasy:** a café at the edge of a nebula, where people play with creatures from four planets on a table
carved from dark stone. Painted, warm in its shadows, lit by neon. Somewhere between a storybook and a night market.

Three words to test anything against: **dark, painted, alive.**

It is not cyberpunk (no cities, no chrome, no rain, no glitch), not a mobile game (no thick white outlines, no candy
gradients, no plastic shine) and not low-poly.

## 1. Color

| Role | Name | Hex | Used for |
|---|---|---|---|
| Dark, 65% | Void | `#11111F` | deepest shadow, space, page background |
| | Deep Space | `#211B35` | stone in shadow, panels |
| | Dark Plum | `#392444` | stone, wood, cloth, what every shadow turns into |
| Mid, 25% | Nebula | `#71365E` | clouds, carpets, the light side of dark things |
| | creature colors | graded | see below |
| Neon, 10% | Neon Pink | `#FF4FAD` | the opponent, light from the left |
| | Cyber Cyan | `#40E5D0` | you, light from the right |
| | Plasma Violet | `#A66BFF` | magic, Nocthra, the sky's own light |
| | Energy Amber | `#FFB45E` | what you can use now, lamps, cost |

**Meaning beats beauty.** Cyan is always yours, pink always theirs, amber always "you can do something here". Don't
use a pink light on something of the player's just because it looks nice.

**The grade.** Colors are authored bright and named, then `grade()` in `style.ts` moves them into this world:
`value = value^1.25 * 0.84`, saturation up by as much as 22% in the middle, then 10% plum. Colors with less than 20%
saturation instead take 24% of a cool lavender (`#8F7FC0`), so white becomes moonlit and not gray. Never paint the
grade in by hand: a color that's already dark gets darkened again.

| Correct | Incorrect |
|---|---|
| fur `0x8a5a3c`, graded by the tool | fur `0x3a2418` "because the game is dark" |
| a black shape made of plum with a pink edge | `0x000000` |
| one amber lamp on a red kettle | amber belly, amber eyes, amber feet |

## 2. Shape and geometry

- **Heavy, simple, cut.** A few large masses, each a handful of flat planes, as if hewn with an axe. How to build them: [MODELING_STANDARDS.md](../CreatureArt/MODELING_STANDARDS.md).
- **One idea per creature**, readable as a black shape at 60 pixels.
- **Large planes, not a mesh.** Planes are big and uneven and follow the form. Many small equal triangles look like a computer model, one round blob looks like a toy. Only eyes and lenses are round.
- **Proportions:** a big head, short limbs, and one part that is far too large. Creatures are about 1 unit tall before the game scales them.
- **Edges are crisp in the model and soft in the paint.** A painted line of light runs along them, broken here and there.
- **The arena** is thick and worn: beveled slabs, grooves about 0.02 wide, corner stones that hold crystals.

## 3. Material

- Stone is dry and broken by strokes; skin is satin; ceramic is glazed; metal is dark or brass, never chrome; cloth is dead matte.
- Two or three finishes per creature. One finish looks like a toy, five look like noise.
- Every soft surface shows the brush: strokes shift the color (dark ones to plum, light ones 1.42 times brighter and warmer), the roughness, and a very shallow relief.
- Values and formulas: [MATERIAL_LIBRARY.md](MATERIAL_LIBRARY.md).

## 4. Light

- **Key:** cool, from above and slightly behind the viewer (`#E4D8FF`). It gives shape and the only shadows.
- **Pink** from the back left, **cyan** from the back right. They draw edges and never light a face from the front.
- **Fill** is violet from above (`#8A7FD0`) and wine from below (`#5A2458`). Shadows always have a color.
- **Glow lights things.** The arena's neon is baked into the stone around it. If something glows and its surroundings don't change, it looks pasted on.
- Values: [LIGHTING_AND_RENDERING.md](LIGHTING_AND_RENDERING.md).

## 5. Neon and bloom

- Bloom is 0.7 strong with a radius of 0.62. Raise a glow, not the bloom.
- Glow strengths: 0.9 a mark on the ground, 1.1 freckles, 1.5 a lamp behind glass, 1.7 a crystal or lens, 2.2 the core of a flame. Above 2.5 everything turns white.
- Light has a body: white-hot where you look straight into it, its own color at the edge.
- Thin lines beat broad surfaces. A ring of light is two fine loops with sparks between them, not a tube.

| Correct | Incorrect |
|---|---|
| a lens, a window into a fire, freckles along the flank | a whole wing that glows |
| a horn that is dark at the root and burns at the tip | a horn in flat orange |
| 5 to 15% of the surface | more than 30%, unless it *is* fire or a ghost |

## 6. Textures

- Painterly means strokes with a direction, at two sizes: broad ones first, small ones only where there's detail.
- Never photos, never noise that looks digital, never tiling that shows.
- No words, logos or real symbols in any texture. Signs show pictures: a crescent, a cup, a star.

## 7. Effects

- An effect is a moment of light: it starts white-hot, takes on its color and is gone within a second.
- Sparks are soft drops with a core, never small solids. Waves are thin rings with a halo.
- Color says who or what: planet color when a creature dies, the owner's color for a capture, amber for power.
- Details: [VFX_ART_GUIDE.md](VFX_ART_GUIDE.md).

## 8. Card pictures

A card shows the same creature **at home**, painted: its planet's ground, its sky, one key light, the pink and the cyan
edge, haze, and brushwork over everything. It isn't a photo of the model on the table.
Details: [CARD_ILLUSTRATION_GUIDE.md](CARD_ILLUSTRATION_GUIDE.md).

## 9. The four planets and the café

| | Ground | Things on it | Light in the skin | Mood |
|---|---|---|---|---|
| **Cindra** | wine-dark rock with glowing cracks | spires, embers | `#FF8A3C` | heat, anger, forge |
| **Vitrix** | wet blue-black glass | crystals | `#5FF0FF` | cold, deep, electric |
| **Mosshara** | soft moss and earth | glowing mushrooms | `#B4FF6A` | damp, old, friendly |
| **Nocthra** | violet stone | floating shards | `#FF6AE0` | dream, secret, moonlight |
| **Café** | dark warm wood | mugs, jars, lamps out of focus | `#FFB45E` | home |

## 10. Interface

- Panels are `#151024` at 92%, with a 1.5 px violet edge (`#5A4580`), a second hairline inside it and a faint light along the top.
- Corners are small: about 70% of what they'd be in a rounded mobile interface.
- Type is **Alegreya Sans**, 600 to 900, with lining figures: a humanist face with a pen in it. Never a geometric or rounded font.
- One filled amber button per screen. Everything else is quiet.

## 11. When you're unsure

1. Squint. Can you still tell what it is and whose it is?
2. Turn emission off in your head. Is there still a picture?
3. Put it next to the [golden assets](GOLDEN_ASSETS.md). Which of them does it belong to?
4. Take something away.
