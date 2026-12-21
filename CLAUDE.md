# Working on this game

A multiplayer browser game the Colyseus community builds in one week, one Discord request at a time.
Each request is a fresh session: what isn't written down here, in `GAME.md` or in `LOG.md` is forgotten.

## Every task
1. Read `GAME.md` (what the game is) and `LOG.md` (what was done, and what was learned).
2. Make the change. Keep the game playable by two or more people at every commit.
3. Run `pnpm typecheck` and `pnpm test`. Add or update a test when the rules of the game change.
4. Run `pnpm smoke` if Chrome is available. GitHub Actions always runs it before publishing.
5. Update `GAME.md` if the design changed, and add one line to `LOG.md`.
6. Commit everything as one commit and push to `main`. The push deploys the server and the client.

## Rules
- The server decides. Clients send inputs, never results.
- `src/shared/` runs on both sides. Keep it pure: no clocks, no randomness, no DOM.
- Read `.claude/skills/colyseus` before writing room, schema or SDK code: the APIs changed in 0.18.
- Asset URLs must be relative (`assets/x.glb`, not `/assets/x.glb`), or they 404 on itch.io.
- Call `markConnected()` once the first state has arrived. The smoke test waits for it.
- `game.json` holds the live server address. Don't change `endpoint`.
- Don't commit secrets, and don't make the server call other services or run what players send it.
- Files in `.github/workflows` can't be changed from here; a push that touches them is rejected.

## Art
`public/assets/` has Kenney's CC0 characters and scenery; see `public/assets/ASSETS.md` for sizes, clips
and working three.js and `@pixi/3d` code. Delete what the game doesn't use. No renderer is installed:
pick one when the game needs it.
