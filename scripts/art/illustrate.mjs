// Paints card pictures from start to end: pnpm art:cards <id...>, or without ids the whole deck (about 80 minutes).
//   creatures/        monsters come from scripts/creatures (`pnpm creatures <id>`), with every point of the full sculpture painted
//   creatures/sets.py  the world behind the figure, for each planet and rarity
//   creatures/objects  the same for things: Gear, Tricks and Energy
//   sculpt.ts --ply   what isn't in either yet, finer than on the table
//   paint.py          stages, lights and renders it in Blender, two at a time
//   cards.py          sky, haze and brushwork, into public/assets/cards
//   originals.py      the cards that follow a real picture, stroke by stroke
// BLENDER is the program, PYTHON one that has numpy, scipy and pillow, ART_WORK the folder for renders.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createServer } from "vite";

const BLENDER = process.env.BLENDER ?? (process.platform === "darwin" ? "/Applications/Blender.app/Contents/MacOS/Blender" : "blender");
const PYTHON = process.env.PYTHON ?? "python3", WORK = process.env.ART_WORK ?? "node_modules/.cache/cards", OUT = "public/assets/cards";
const CREATURES = "node_modules/.cache/creatures";
const ORIGINALS = ["cindra-skull", "cafe-dose", "mosshara-deny"];

const run = (command, args) => new Promise((done, reject) => {
  spawn(command, args, { stdio: ["ignore", "inherit", "inherit"] }).on("error", reject).on("exit", (code) => (code === 0 ? done() : reject(new Error(`${command} exited with ${code}`))));
});

const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: "custom", logLevel: "error" });
const { CARDS } = await server.ssrLoadModule("/src/shared/cards.ts");
await server.close();

const unknown = process.argv.slice(2).filter((id) => !CARDS[id]);
if (unknown.length) { console.error(`No such card: ${unknown.join(", ")}`); process.exit(1); }
const ids = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(CARDS);
const staged = ids.filter((id) => !ORIGINALS.includes(id)), originals = ids.filter((id) => ORIGINALS.includes(id));
if (staged.length && !existsSync(BLENDER) && BLENDER !== "blender") { console.error(`Blender isn't at ${BLENDER}. Set BLENDER to where it is.`); process.exit(1); }

// how much is going on behind the figure: scripts/creatures/sets.py and `sky` in cards.py
const STEPS = { common: 1, uncommon: 2, rare: 3, super: 3 };
mkdirSync(`${WORK}/ply`, { recursive: true });
mkdirSync(OUT, { recursive: true });
const sculpted = (id) => existsSync(`scripts/creatures/roster/${id}.py`) || existsSync(`scripts/creatures/objects/${id}.py`);
const creatures = staged.filter(sculpted), others = staged.filter((id) => !creatures.includes(id));
writeFileSync(`${WORK}/cards.txt`, Object.values(CARDS).map(({ id, rarity }) => `${id} ${rarity === "rare" || rarity === "super" ? "layers" : "framed"} ${STEPS[rarity] ?? 1}${sculpted(id) ? " painted" : ""}\n`).join(""));
if (staged.length) {
  if (others.length) { await run("pnpm", ["exec", "tsx", "scripts/art/sculpt.ts", "--ply", `${WORK}/ply`, "90", ...others]); }
  if (creatures.length) { await run("node", ["scripts/creatures/make.mjs", "--only", "card", ...creatures]); }
  const sets = [...new Set(staged.map((id) => `set-${id.split("-")[0]}-${STEPS[CARDS[id].rarity] ?? 1}`))], stale = sets.filter((id) => !existsSync(`${CREATURES}/ply/${id}.ply`) || statSync(`${CREATURES}/ply/${id}.ply`).mtime < statSync("scripts/creatures/sets.py").mtime);
  if (stale.length) { await run("node", ["scripts/creatures/make.mjs", ...stale]); }
  // worlds stay for the next time, figures are too big to keep: 10 to 30 MB each
  for (const id of creatures) { renameSync(`${CREATURES}/ply/${id}.ply`, `${WORK}/ply/${id}.ply`); }
  for (const id of sets) { const link = `${WORK}/ply/${id}.ply`; rmSync(link, { force: true }); symlinkSync(resolve(`${CREATURES}/ply/${id}.ply`), link); }
  await Promise.all([0, 1].map((part) => run(BLENDER, ["-b", "--factory-startup", "--python-exit-code", "1", "-P", "scripts/art/paint.py", "--", WORK, "--part", `${part}/2`, ...staged])));
  await run(PYTHON, ["scripts/art/cards.py", WORK, OUT, ...staged]);
  for (const id of staged) { rmSync(`${WORK}/ply/${id}.ply`, { force: true }); }
}
if (originals.length) { await run(PYTHON, ["scripts/art/originals.py", OUT, ...originals]); }
