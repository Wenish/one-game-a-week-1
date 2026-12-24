# Handoff

Work in progress on the branch `neon-cosmic-fantasy`, stopped early because the computer ran out of battery.
Delete this file when the list below is done.

## Asked for

- Move the whole game to the art direction Neon Cosmic Fantasy, reproducibly, with 14 documents in this folder, checks and before/after pictures. Rules, layout, card texts and costs stay as they are.
- Dose of Insanity and Deathskull in Space Wood must be recognizable as the artists' paintings.

## State

- **In the game:** everything in [MIGRATION_STATUS.md](MIGRATION_STATUS.md): sculptures, arena, café, all 176 card pictures, effects, interface, font.
- **Tools:** `pnpm art:models`, `art:cards`, `art:check`, `art:look`, `art:states`. `art:cards` was run from start to end for two cards.
- **Documents:** all 14 are written. `GAME.md`, `CLAUDE.md` and `CREDITS.md` are updated.
- **Last results:** `pnpm typecheck` passed, `pnpm test` 108 passing, `pnpm smoke` passed, `pnpm art:check` 101 sculptures with 0 outside the limits.
- **Changed after those test runs:** the arena's two pictures (baked again at 2048²) and 17 Trick pictures. The new arena hasn't been looked at in the game yet.

## Left to do

1. Pictures in `images/` that the documents link to. Expected names: `before-table`, `before-cards`, `before-lobby`, `after-table`, `after-cards`, `after-lobby`, `golden-assets`, `golden-cards`, `cards-in-hand`, `creatures`, `effects`, `all-cards`, `card-deathskull`, `card-dose` (all `.webp`). Any that are missing can be made with `pnpm art:look` (queries in [QUALITY_VALIDATION.md](QUALITY_VALIDATION.md)). The "before" ones need the gallery folder copied into a checkout of `c1cb970`.
2. Look at the match with the new arena, then run typecheck, test, smoke and `pnpm art:states` again. `MIGRATION_STATUS.md` says every screen was checked: that was before the last sculpture, metal shader and arena changes.
3. Performance was never measured: compare frames per second of a full table with `c1cb970`. Don't rely on the performance notes in `LIGHTING_AND_RENDERING.md` until then.
4. Check that `scripts/cover/` still draws, without overwriting `cover.png`.
5. The project asks for one commit per request: squash before this goes to `main`.
6. `LOG.md` isn't edited by hand. Its line: "Gave the whole game a painted look, Neon Cosmic Fantasy: sculpted creatures, a stone arena, a painting for every card, and guides and tools in Documentation/ArtDirection to make more."

## Good to know

- `originals.py` must win over `cards.py` for `cafe-dose` and `cindra-skull`. `pnpm art:cards` takes care of it.
- In `sculpt.ts`, glow that fades towards the root is for creatures only. In Trick scenes it ruined arrows, flames and the heart.
- `cover.png` and the "low-poly" tag in `ITCH.md` still show the old look, because those only change when asked for.
- On the computer this was made on, a git worktree of the old version is left in the session's temporary folder: `git worktree list`, then `git worktree remove --force <path>`.
