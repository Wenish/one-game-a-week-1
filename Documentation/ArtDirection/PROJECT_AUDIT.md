# Project audit

What the game looked like before Neon Cosmic Fantasy, taken at commit `c1cb970`, and what was decided for each part.

![The match before](images/before-table.webp)
![Cards before](images/before-cards.webp)
![The café before](images/before-lobby.webp)

## Technology

| | |
|---|---|
| Engine | None: a TypeScript web client, built with Vite, talking to a Colyseus 0.18 server |
| 3D | `@pixi/3d` 0.2.1 (WebGL here; PBR materials, spot, point and directional lights, one shadow map, a bloom pass) |
| 2D | `pixi.js` 8.24, on the same canvas: interface, menus, cards |
| Extending shaders | GLSL "shader bits" hooked into the PBR material, and full programs for the rare cards' foil |
| Post-processing | `BloomEffect` only. No SSAO, no color grading, no reflections, no environment maps |
| Size limit | `public/assets/` stays under 20 MB (it had only sounds, 2 MB) |

Everything visible was made in code from about seven primitives. There were no textures, no model files and no fonts.

## Inventory

### 1. Monsters (100) and Gear (16)
- **Was:** 5 to 30 primitives each (`models.ts`): icospheres with one subdivision, 7-sided cones, 10-sided tubes, `flatShading: true`, one roughness for all, glow only as flat bright shapes.
- **Quality:** charming, clear silhouettes and good character ideas. Visibly low-poly, plastic, with hard seams where parts met.
- **Needed:** continuous surfaces, materials that differ, eyes with a gaze, painted light, glow with a source.
- **Depends on it:** match table, café tables, booster fan, card pictures, tests of `hasModel`, the cover script.
- **Decision: modify.** The part lists are the creatures' identity and were kept as the sculptor's input. The renderer of them was replaced. The three golden assets and Deathskull were redesigned part by part.

### 2. Board
- **Was:** a flat brown box with colored strips, two gray icospheres for moons, thick flat rings around them.
- **Quality:** readable, but looks like a prototype.
- **Needed:** a carved stone arena with depth, light that comes from its edges, moons with craters.
- **Depends on it:** all positions (`scene.ts`), dragging, highlights. The size, 4 x 2.6 units, is fixed.
- **Decision: replace** the visible board, **retain** all positions, zones and hit areas.

### 3. Environment
- **Was (match):** a window frame, dots for stars, a faceted planet with flat rings. **Was (café):** boxes and tubes, a checkered floor made of tiles, a carpet of flat strips.
- **Decision: replace** the sky, the ring, the floor and the match's surroundings. **Modify** the furniture (same places and sizes, new shapes). **Retain** the café's layout, walking area and interactions.

### 4. Props
- **Was:** mugs, energy planets, decks, card tokens, spaceships, robot, espresso machine, plants: primitives as above.
- **Decision: modify**: rebuilt as parts, then sculpted with the same tool as the creatures.

### 5. Card illustrations (176, and Deny, which came during the work)
- **Was:** monsters and Gear were photos of the 3D model on a gradient. 44 tricks were a few flat vector shapes. Rare cards already had their own layered shader worlds.
- **Quality:** weakest part. Two styles in one hand, no light, no place, no story.
- **Decision: replace** all pictures with painted ones. **Retain** the frame layout, text, numbers, the rare cards' foil and depth effect, and the wear shader.

### 6. Materials and textures
- **Was:** one material recipe (`roughness 0.75, metallic 0`), no textures.
- **Decision: replace** with ten named finishes and one painted-surface shader ([MATERIAL_LIBRARY.md](MATERIAL_LIBRARY.md)).

### 7. Lighting and VFX
- **Was:** a warm lamp, a warm front light, two weak colored point lights; bloom at 0.55. Sparks were small icospheres, waves were flat rings.
- **Decision: replace** the values with presets, **modify** each effect's look, **retain** all timing, triggers and shake.

### 8. Interface
- **Was:** the system's rounded font, flat dark-blue panels, thick outlines.
- **Decision: modify** colors, font and frames only. Positions, sizes and behavior are unchanged.

## What the audit found that shaped the work

- **No environment map** means metal has nothing to mirror and turns brown. The sculpture shader paints a reflection instead.
- **One color pass and one shadow map** mean soft occlusion has to be baked: per point in creatures, per pixel in the arena.
- **Vertex colors are free, textures are not.** 100 textured creatures would break the 20 MB limit. A sculpture stores color, openness, glow, roughness, metal and rim per point, and all of them share one material and one shader.
- **Creatures were already data.** One list of parts could therefore feed both the table and the cards, so they can't drift apart.
