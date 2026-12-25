import { defineServer, defineRoom, monitor, playground } from "colyseus";
import { CafeRoom } from "./rooms/CafeRoom.js";
import { LessonRoom } from "./rooms/LessonRoom.js";
import { LobbyRoom } from "./rooms/LobbyRoom.js";
import { TacticsRoom } from "./rooms/TacticsRoom.js";

/**
 * Goes to the default WebSocket transport, which pings every 3 seconds and drops who misses this many in a row.
 * Its own limit of 2 dropped slow computers while they were still building the table.
 */
const transportOptions = { pingMaxRetries: 10 };

const server = defineServer({
  ...transportOptions,
  rooms: {
    lobby: defineRoom(LobbyRoom),
    cafe: defineRoom(CafeRoom),
    lesson: defineRoom(LessonRoom),
    tactics: defineRoom(TacticsRoom),
  },

  express: (app) => {
    if (process.env.NODE_ENV !== "production") {
      app.use("/monitor", monitor());
      app.use("/playground", playground());
    }
  }
});

export default server;

/** Named export read by the `colyseus/vite` plugin's `serverEntry`. */
export { server };
