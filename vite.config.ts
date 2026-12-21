import { defineConfig } from "vite";
import { colyseus } from "colyseus/vite";

export default defineConfig(({ mode }) => ({
  // itch.io serves the client from a subfolder, so asset paths must be relative
  base: "./",
  build: { outDir: "dist/client", chunkSizeWarningLimit: 2048 },
  plugins: [
    // `--mode client` builds only the static client, for itch.io
    ...(mode === "client" ? [] : [colyseus({ serverEntry: "/src/app.config.ts" })]),
  ],
}));
