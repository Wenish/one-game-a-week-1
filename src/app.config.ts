import { defineServer, defineRoom, monitor, playground } from "colyseus";
import { CafeRoom } from "./rooms/CafeRoom.js";

const server = defineServer({
  rooms: {
    cafe: defineRoom(CafeRoom),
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
