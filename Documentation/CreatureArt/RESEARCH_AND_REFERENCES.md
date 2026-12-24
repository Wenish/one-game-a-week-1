# Research and references

How other artists reach a painted look in 3D, and what we took from it. Each finding says how sure it is:

- **Read**: we opened the page and it says so.
- **Snippet**: only seen in search results. The page couldn't be opened.
- **Seen**: our own reading of the concept sheet.
- **Ours**: a decision or a measurement from this project.

## What makes the look

| Finding | Sure? | Source |
|---|---|---|
| Arcane's artists "painted highlights and shadows directly onto textures" and avoided procedural shading and automatic lighting | Read | [RedShark: why Arcane looks so good](https://www.redsharknews.com/why-netflixs-arcane-looks-so-good-how-fortiche-ramped-up-the-animation-pipeline) |
| A game character in that style: base colors, then generators driven by surface direction and ambient occlusion, then hand-painted occlusion and light. Procedural help and hand painting work together | Read | [80.lv: a game-ready character with an Arcane aesthetic](https://80.lv/articles/creating-a-game-ready-character-with-an-arcane-aesthetic) |
| A stylized creature stands on "a clean and strong silhouette with good primary and secondary shapes". Its colors start as black and white values and are mapped to gradients, with contact shadows on top. About 12,000 triangles | Read | [80.lv: designing a stylized creature](https://80.lv/articles/designing-a-stylized-creature-in-zbrush-blender-marmoset-toolbag) |
| Crystals: a gradient of three colors from light at the top to dark, then bright edges | Read | [80.lv: a hand-painted crystal sword](https://80.lv/articles/how-to-make-magical-hand-painted-crystal-sword-in-3d) |
| Hades builds its models after the character's portrait, bakes occlusion, curvature and thickness, and lays black lines over everything | Read | [Game Developer: hand-painted characters in Hades](https://gamedeveloper.com/art/learn-how-supergiant-brought-i-hades-i-hand-painted-characters-to-life) |
| League of Legends bakes light into its textures | Snippet | Breakdown of Nexus Illaoi |
| Breaking up the surface direction into brush strokes (Blender Studio's "brush stroke" tools) | Snippet | Blender Studio |

**What we took:** light, shadow, wear and gaps belong into the texture. They come from baked occlusion and curvature, laid on in strokes. The lamps of the game only add to that. We don't use black lines: the sheet has thin *light* lines instead.

**The recipe we follow.** Wenish sent [CG Geek: Arcane style rendering in Blender](https://www.youtube.com/watch?v=EWHCjienXJ0) and its transcript (read in full; the video itself wasn't watched). Low-poly rocks with sharp edges, then Ucupaint layers: edge detect, cracks masked by edges and noise, occlusion with a hard blue step, strokes at 20% strength, dark contact lines, thin cream highlights. How each became a rule is in [3D_ASSET_PIPELINE.md](3D_ASSET_PIPELINE.md). None of the video's files, brushes or textures are used.

## What the concept sheet does

All of this is **seen**.

- Broad flat planes with soft borders. Few of them: a neck has 6 to 10, a kettle's body 8 around.
- A thin light line along nearly every edge, and a dark gap wherever one thing lies on another.
- Muted lavender, indigo, plum and bronze cover most of a creature. One or two things glow.
- Overlapping plates (feathers, petals, armor) carry the detail, never surface noise.
- Clear flesh is deep in the middle and bright at the rim.
- Eyes are small, dark or glowing, and set into the head.

## AI model generators

Assessed on paper, not installed. They need more memory or disk than this machine has (16 GB of memory, about 5 GB of disk free), and what they make still has to be cleaned up, unwrapped and split into parts that move.

| Generator | License | Needs | Sure? |
|---|---|---|---|
| TRELLIS.2 | MIT | 16 to 24 GB of graphics memory, not for Apple chips | Snippet |
| Hunyuan3D 2.1 | Excludes the EU, the UK and South Korea | 10 to 29 GB | Snippet |
| TripoSR | MIT | About 6 GB, less detail | Snippet |

These numbers come from blogs that disagree with each other. Check the projects' own pages before relying on them.

## Photos to study shapes from

Since 2026-12-24 every new creature and thing starts with photos of what it's made of. `scripts/creatures/reference.py` puts a row of them for each search on one sheet, from Wikimedia Commons and Openverse. Both are free services: it asks for one picture at a time, waits in between and keeps what it found in a cache folder. If a site says it's too busy, go on without. The photos stay out of the repo and nothing is traced from them: they answer questions such as how a pinwheel folds or where a dachshund's neck starts.
