# Environment art guide

## The arena

![The arena](images/after-table.webp)

Built from hewn blocks and painted by `scripts/art/arena.py`, toned by `scripts/art/finish.py`. One mesh, one set of UVs, two pictures. The look is the creatures': flat faces, straight uneven edges, one color for each face, light along worn edges, blue in the gaps ([style guide](../CreatureArt/CREATURE_ART_STYLE_GUIDE.md)).

| File | What | Size |
|---|---|---|
| `arena.glb` | uneven floor stones, a ring of wedges around each moon, frame, corner stones, rock islands, crystals | 5,800 triangles |
| `arena-color.webp` | painted stone times baked light | 2048² |
| `arena-glow.webp` | neon, and the light it throws on stone | 2048² |

```sh
blender -b --factory-startup -P scripts/art/arena.py -- <work> 2048 72       # some minutes on a CPU. 1024 16 takes 15 seconds, for a try
python scripts/art/finish.py arena <work>/arena-raw.npz public/assets
cp <work>/arena.glb public/assets/
```

- **Fixed by the rules of the game:** the table is 4 x 2.6 units, moons at x = ±0.95, docks along the long sides. `scene.ts` places everything by these numbers. Decorate around them, never move them.
- **Near edge cyan, far edge pink.** Every player sees themselves near, so the arena is never turned.
- **Height:** nothing on the playing field rises above 0.02, or monsters sink into it.
- **The floor is the calmest thing in the picture:** large stones, little contrast, thin gaps. Paint, cracks and bright edges belong to the frame and the rocks.
- Stone color: `#5F5880` after the finishing pass, contrast 1.3 around a value of 0.17. Lighter than it feels: creatures need to stand off it.
- Things that change (whose moon it is, whose turn, spent energy) are halos in `scene.ts`, not in the bake.

## The sky

`python scripts/art/finish.py sky public/assets`: 4096 x 2048, equirectangular, clouds folded over each other in
`#3B2470`, `#5A2F9E`, `#C8389A` and a little blue, with lit edges in pink and orange. Stars are added by a shader
(`starsBit`), because stars in a picture this size would be blurry.
`finish.py rings` paints the bands around the planet: amber, rose, pink and violet, from the inside out.

- The brightest part of the sky is behind the far edge, so it frames the table and never sits behind a monster you must read.
- Keep the lower half dark: the hand of cards is in front of it.

## The café

![The café](images/after-lobby.webp)

- Its layout is `src/shared/lobby.ts` and belongs to the game's rules: walls, tables and counters stay where they are.
- Furniture is in `src/client/cafeParts.ts`, from the same parts as creatures. Built things stay sharp; those in `ROOM_SOFT` (the grading owl, the trees) melt.
- The floor is one painted picture, `cafe-floor.webp` (`finish.py floor`), with the light pools of the lamps already in it. The rug shows the phases of the moon.
- Warm light belongs to the counter: it's where you're meant to go. The rest of the room is violet.
- Seats and handles have a small highlight; big surfaces don't, so guests and their hats are what you see first.

## Props

The moon and the mugs are made like creatures: `scripts/creatures/roster/prop-*.py`, then `pnpm creatures prop-moon`. Decks and energy planets are drawn by
`scene.ts`; planets have flat faces with one tone each (`planetSkin`). Guests' names, prices and other text are always interface, never part of a model.

## Checklist for a new place or thing

- [ ] Something dark, something mid, one light source.
- [ ] No straight edge longer than a creature without a nick, bevel or groove.
- [ ] You can still find your guest, or your monster, in half a second.
- [ ] It says something about a café in space: cups, moons, stars, brass, plants. No generic crates.
- [ ] Under 20,000 points, or baked into something that exists.

| Correct | Incorrect |
|---|---|
| neon that colors the stone next to it | a bright strip on a surface that stays the same |
| crystals in groups of three, different heights | one crystal per corner, all the same |
| a rug with worn, painted moons | a rug with crisp vector moons |
