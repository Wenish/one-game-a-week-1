# Weekly game

A multiplayer game built in one week by the [Colyseus](https://colyseus.io) community. People ask for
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

Every push to `main` deploys the server to Colyseus Cloud and the client to itch.io, at
`colyseus.itch.io/<this repo's name>`.

Models by [Kenney](https://www.kenney.nl) (CC0).
