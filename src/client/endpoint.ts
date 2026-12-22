/** Where the game server is: this page's own host in development, set by the publish workflow otherwise. */
export const endpoint: string = import.meta.env.VITE_ENDPOINT || location.origin;

/** Tells `pnpm smoke` that this page joined a room. Call it once the first state has arrived. */
export function markConnected() {
  document.documentElement.dataset.connected = "true";
}
