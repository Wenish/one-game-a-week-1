import game from "../../game.json";

/** Where the game server is: this page's own host in development, Colyseus Cloud once published. */
export const endpoint: string =
  import.meta.env.VITE_ENDPOINT || (import.meta.env.DEV ? location.origin : game.endpoint);

/** Tells `pnpm smoke` that this page joined a room. Call it once the first state has arrived. */
export function markConnected() {
  document.documentElement.dataset.connected = "true";
}
