# Moonhold Café

A cozy neon 1v1 card game about capturing two moons on a café table. It's a multiplayer game built in one week by the [Colyseus](https://colyseus.io) community. People ask for
features on Discord, anyone can vote them down, and Valeryia, the Colyseus bot, builds the rest.

- `GAME.md`: what the game is
- `LOG.md`: what was built, and who asked for it

## Run it

```sh
pnpm install
pnpm start      # http://localhost:5173, open two tabs
pnpm test
pnpm smoke      # two real browsers against the production build, needs Chrome
```

`src/rooms/` is the server, `src/client/` the browser, and `src/shared/` runs on both.

Every push to `main` that passes the checks deploys the server to
`demos.colyseus.cloud/<this repo's name>` and the client to `colyseus.itch.io/<this repo's name>`.

Art credits are in `CREDITS.md`.
