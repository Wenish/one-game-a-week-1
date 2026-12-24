# Style guide: Neon Cosmic Fantasy in 3D

Read from the concept sheet and confirmed on the golden creatures. If a rule and the sheet disagree, the sheet is right.

![Sheet and game](images/golden-next-to-sheet.webp)

## The five things that make it look right

1. **One idea, readable as a black shape.** A heron whose head is a telescope. A kettle on claws. Say it in one sentence before you start, and check `view=sheet`: the white silhouette has to say it too.
2. **Big, middle, small.** One big form (about 60% of the area), two to four middle ones, and small ones only near the face or where parts meet.
3. **Cut, not blown up.** The base model is a hard-edged low-poly block-in: few, large, irregular flat faces with straight edges, in separate chunks. It has to look good as bare clay. Nothing is round except eyes, lenses and lamps. Every plane has its own flat color.
4. **Light lines, ink, dark gaps.** Edges that face the light have a thin cream line, broken here and there. Where one thing lies on another there is a dark plum line.
5. **One or two lights.** They mark what matters: an eye, a lens, a core. Everything else stays muted.

## Forms

| Family | Used for | Built with |
|---|---|---|
| Egg and teardrop | Bodies, bells, heads | `stone`, `block` |
| Eight- and six-sided vessels | Pots, golems, machines | `stone`, `turned(sides=8)` |
| Leaves with thickness | Feathers, petals, armor, cloth | `plate`, `tiles` |
| Ribbons | Tentacles, tails, loose cloth | `ribbon` |
| Cut stone | Fists, crystals, rubble | `rock`, `crystal` |

- About 1 tall, never above 1.45. The camera of the match looks down steeply: heads and backs matter more than bellies and legs. Make the head 10 to 20% bigger than feels right.
- Thin parts are fine if they are long and few (heron legs). Many thin things turn into noise on the table.
- Overlapping rows: show about half of each plate. Two or three broad plates side by side and three or four rows are enough for a wing. Few and broad beats many and thin.

## Nothing around it

**A creature ends where its body ends.** No rings, orbiting stones, gems, sparks, smoke or trails around it (wenish asked for that). In a match the space around a monster already means something: a ring is whose it is or its Gear, a bubble is Shield, sparks are a hit. Decoration there would lie to the player, and Gear would get stuck in it.

- What the sheet shows floating beside a creature goes into its body (a crystal that grows from it) or is left out.
- Only the game adds effects, in `scene.ts`, and only when something happens.

## Faces

- **Fierce, not cute.** The players asked for it. No big cartoon eyes with pupils, no smiles, no blush.
- **Follow the sheet's faces.** Never add brows, lids or hoods to make a creature look angry (wenish asked for that). Fierce comes from what it is: claws, horns, weight and posture.
- Eyes are plain: dark with one spark, or a small lamp.
- Eyes, nose and mouth are set *into* the form. Use `dents` for sockets.

## Color

| Share | What | Examples |
|---|---|---|
| About 60% | The body's muted main color | Lavender `B0A4C8`, wine red `C02C3C`, periwinkle `5C80E8` |
| About 30% | A dark partner | Night blue `2A2756`, plum iron `3A2A52` |
| About 10% | Metal, bone, accents | Bronze `8A4226`, brass `B8622E` |
| Below 5% of the surface | Light | Amber, cyan, pink. Creatures of light, such as jellies, may go to 30% |

- Choose colors a step darker than you want them: the painter adds light, and dark, pure colors are what make the sheet glow.
- Shadows go towards plum, light towards pink or cream. Never towards gray or black and white.
- Every long form changes color along the way: dark at the root, pale at the tip.
- The planet decides the family: Cindra red, wine and ember. Vitrix indigo, ice and cyan. Mosshara moss, bark and lime. Nocthra violet and night. Café bronze, cream and coffee.

## Motion

Something always moves by itself, slowly: arms trail, feathers lift, a tail sways. Only parts of its body move. Bodies and faces stay still, so the attack and hit animations of the game stay readable.

## Not like this

- Balls melted together, round tubes as limbs, eyes stuck on, angry brows.
- Noise or speckles on the surface to look "detailed".
- Glow on more than two things, or a glow that turns white.
- Copying the sheet's stone bases, rings and floating stones: see "Nothing around it".
