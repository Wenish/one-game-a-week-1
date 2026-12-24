# Motion guide

There are no skeletons. Every point knows how far it lags behind and in which rhythm, and the shader moves it. That is one draw call for each monster, costs nothing on the processor and is enough for what a match shows: monsters that breathe, trail and sway.

## In a roster file

```python
c.add("tail", block(...), follow=((-0.15, 0.55, -0.2), 0.8, 0.30), phase=0.1)
```

| | Means | Usual |
|---|---|---|
| root | the point where the part is attached. It stays still | where it meets the body |
| reach | how far from the root it swings fully | its length |
| amount | how far | 0.04 a head, 0.1 ears and wings at rest, 0.2 to 0.3 tails, flames and tentacles |
| `phase` | when, 0 to 1 | left and right differ by 0.1 to 0.3 |

- What sits on a moving part needs the **same** `follow`, or it comes off: a lantern on its hook, eyes on a swinging head.
- Faces and bodies stay still. Something always moves, but only one or two things.
- Nothing moves away from the body.

## What the game adds

`src/client/scene.ts` moves the whole model: it drops in, lunges, gets hit, shivers when pinned, glows, turns to ash. These work with every creature because `buildModel()` gives a container with meshes, and `setFlash` and `dissolve` reach all of them. Shadows move along.

## Why no skeletons

We tried in the [experiments](EXPERIMENT_RESULTS.md) what they'd add. Walking isn't in the game: monsters glide. Skeletons would cost a pose for each monster and frame, a rig for each body and a larger file. If a creature ever has to walk, the library loads glTF skins.
