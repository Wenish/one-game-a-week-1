# Quality checks

## By machine

| Run | Finds |
|---|---|
| `pnpm creatures:check` | files above 120 KB or 6,000 points, too few points, wrong height, not on the ground, too much light, too dark |
| `pnpm test` | monsters without a model or a card, assets above 20 MB, files nobody uses |
| `pnpm smoke` | two players can join and play |
| `node scripts/art/gallery/states.mjs <folder>` | pictures of the real café and match in two browsers |
| `node scripts/art/gallery/speed.mjs` | frames per second with a full table |

## By eye

Look at every creature, not at a sample. Four pictures are enough:

```sh
sh scripts/creatures/look.sh a.png 30 <id>                                  # from the front
SIDES=1 BUILD=0 sh scripts/creatures/look.sh b.png 30 <id>                  # and from the other side
MORE="&bare=1&light=neutral" BUILD=0 sh scripts/creatures/look.sh c.png 30 <id>   # as bare clay
node scripts/art/gallery/shoot.mjs d.png "view=table&ids=<id>,vitrix-heron" 1300 700   # where it will stand
```

- [ ] I can say what it is after one second, at table size
- [ ] its black shape is different from the others of its planet
- [ ] the bare model looks carved, with few, large, flat faces
- [ ] head, neck and legs are attached where they should be, and nothing floats
- [ ] both eyes can be seen, and it doesn't look angry unless it should
- [ ] one or two lights, no more
- [ ] it looks right next to the three golden creatures
- [ ] its card can be read, and shows its best side

## Usual mistakes

| You see | Do |
|---|---|
| An eye that is half gone | flatten the head there (`flats`) or move it out by 0.02 |
| Wool or leaves like gravel | half as many rocks, twice as large |
| A dark creature disappears on the table | one lighter main color, or a pale belly, mane or mask |
| Stains on thin plates | two plates touch: move the upper one out by its thickness |
| A stiff animal | one foreleg ahead (`step`), head turned by 0.1, tail to one side |
