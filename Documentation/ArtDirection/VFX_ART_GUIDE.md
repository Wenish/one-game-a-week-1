# VFX art guide

Effects tell you what happened, to whom and how hard. Everything else is decoration, and there's little of it.

![Effects](images/effects.webp)

## Building blocks

| | Function | Looks like |
|---|---|---|
| Spark | `burst(position, color, count, speed, drift)` in `scene.ts` | soft drops with a white core, drawn out along their way, 0.07 to 0.21 large, gone after 0.9 to 1.5 s |
| Wave | `ripple(position, color, size)` | a fine ring with a halo, running over the table |
| Marker | `shine(halo(...), size)` | a ring or a pool of light on the ground |
| Film | `bubble(color)` | the Shield |
| Light | a `PointLight` that is always there at 0 | the flash of the swarm. Adding a light later makes every material compile again |
| Number | `label()` in the interface | damage and Power |
| Sparks over the interface | `createSparks()` in `sparks.ts` | the same drops, scraps of foil and rings, pooled sprites, at most 420 |

## Colors

| Event | Color |
|---|---|
| a monster is destroyed | its planet's |
| a moon is captured | its new owner's, cyan or pink |
| damage | near white, amber if it destroys |
| Shield | `#8FE8FF` |
| something you can use | amber |
| Deny | emerald `#2DFF94`: a barrier, then the monster burns away from the top down (`dissolving()`) |
| Deathskull | blood red `#FF3414`, the only effect that turns the whole table |
| Thunder Bolt | the table goes dark, then white lightning in edges of gold `#FFC24A` and red: the only effect with drawn frames and speed lines |

## Timing

The timing was tuned in play and didn't change with the new look. Keep to it:

- **Hit:** a hit stop, then sparks away from the blow, a wave, a white flash on the monster's skin.
- **Defeat:** it swells and flickers, then bursts: 14 sparks plus 24 per unit of height, and one wave.
- **Booster:** the wrapper holds still for 0.11 s as the cut goes through. A flip takes 0.52, 0.68 or 1 second by rarity. **Walkout:** 8.9 seconds, its times are at the top of `walkout.ts`, and the sounds in `bake.py` have the same.
- **Finisher:** 3 seconds. **Swarm:** 3 seconds, at 0.55 the skull rises, at 1.55 the first bite.
- Shaking is much weaker for people whose system asks for less motion.

## Add one

1. Write down what it tells the player. If something already tells it, stop here.
2. Build it from the blocks above. One burst and one wave are nearly always enough.
3. Start white-hot, then the color, then gone, within 1 second.
4. Look at it in the middle: `pnpm art:look out.png "view=table&fx=defeat&after=0.9"`. `fx` can be `hit`, `block`, `capture`, `defeat`, `starlight`, `swarm`, `deny` or `finisher`; add yours to `effects` in `scripts/art/gallery/gallery.ts`. Opening a booster is `"view=booster&kind=cindra&ids=cindra-m1,cindra-skull&press=0.2,2,2.6&after=9"`.
5. Destroy every `halo()` you made. They aren't cached.

| Correct | Incorrect |
|---|---|
| 20 sparks of different sizes | 200 of the same |
| a ring 0.02 thin | a ring as thick as a finger |
| sparks fly away from the attacker | sparks fly in all directions |
| the monster stays visible through it | a white-out |

## Known limits

Particles are single meshes, so more than about 150 at once cost frames. There's no distortion, no trails and no depth
of field in the renderer; a mote stretched along its speed stands in for a trail.
