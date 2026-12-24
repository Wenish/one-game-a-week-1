# Environment art guide

## The arena

![The arena](images/after-table.webp)

Built and lit by `scripts/art/arena.py`, painted over by `scripts/art/finish.py`. One mesh, one set of UVs, two pictures.

| File | What | Size |
|---|---|---|
| `arena.glb` | slabs, frame, grooves, corner stones, rock islands, crystals | 37,000 triangles |
| `arena-color.webp` | painted stone times baked light | 2048² |
| `arena-glow.webp` | neon, and the light it throws on stone | 2048² |

```sh
blender -b --factory-startup -P scripts/art/arena.py -- <work> 2048 128      # 10 to 20 minutes on a CPU. 1024 16 for a try
python scripts/art/finish.py arena <work>/arena-raw.npz public/assets
cp <work>/arena.glb public/assets/
```

- **Fixed by the rules of the game:** the table is 4 x 2.6 units, moons at x = ±0.95, docks along the long sides. `scene.ts` places everything by these numbers. Decorate around them, never move them.
- **Near edge cyan, far edge pink.** Every player sees themselves near, so the arena is never turned.
- **Height:** nothing on the playing field rises above 0.02, or monsters sink into it.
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

Mugs, decks, moons and energy planets are in `PROPS` in `src/client/parts.ts`. Craters are taken out of the moon by
`CRATERS` in `sculpt.ts`. Guests' names, prices and other text are always interface, never part of a model.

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
