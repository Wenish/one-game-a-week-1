# Texture and UV guide

Nobody paints or unwraps by hand: `scripts/creatures/texture.py` does both from the blocks. This page says what it does and which knobs a roster file has.

## Unwrapping

- `planes()` groups triangles into flat faces. Seams run along their edges, where the paint changes anyway, so a seam is never seen.
- `xatlas` packs the faces on 512². Painting happens at 1024² and is scaled down.
- Paint runs a few pixels over the edge of every face, so that no background shines through from far away.
- What is shut in from all sides is left out.
- Good values: 50 to 70% of the picture used, 100 to 500 islands. More islands mean too many tiny faces: take fewer, larger blocks.

## Colors

- A part has one color, or a ramp along its form: `[(0, dark), (0.5, color), (1, light)]`. 0 is the first ring, foot or root. `shades(color)` makes a usual one, `dark()` and `light()` go one step.
- Give a color **one step darker** than you want to see. The painter adds light.
- Neighbours need a difference in lightness, not only in hue. Check it on the table, where a creature is 80 pixels tall.

## Brush strokes by hand

`c.mark(parts, path, wide, color, strength)` lays one stroke onto the surface: shine on a glaze, a plane of light on a neck, a stripe. Two to five for each creature, none on the face.

## Materials

`mat=` is one of nine presets, described in the [material library](MATERIAL_LIBRARY.md). Change one with `finish=dict(...)` instead of adding another. `glow=` is how much a part shines by itself: 0.1 for a hint, 0.3 to 0.5 for fire and crystals, 0.6 to 0.9 for a small lamp. Large things that glow above 0.4 turn white.

## What goes into the file

| | Size | Holds |
|---|---|---|
| Color | 512², WebP, quality 72 | the painting with its light, wear and ink |
| Detail | 256², WebP | how much it glows |
| Points | 16 bits each | place, normal, motion, finish |
