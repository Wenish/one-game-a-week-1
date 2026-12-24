// Makes creatures from start to end: pnpm creatures [--only sculpt|paint|card] <id…>, or without ids all of the roster.
// "card" makes the fine version `pnpm art:cards` paints pictures of, instead of the game's model. Worlds (sets.py) and things (objects/) only have that one.
//   sculpt_all.py  the blocks, and a copy with many points for the paint, in Blender
//   texture.py     paints both
//   pack.mjs       public/assets/creatures/<id>.glb
// BLENDER is the program, PYTHON one that has numpy, scipy, pillow and xatlas, ART_NODE the folder of the npm packages pack.mjs needs, ART_WORK the one for what's in between.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";

const BLENDER = process.env.BLENDER ?? (process.platform === "darwin" ? "/Applications/Blender.app/Contents/MacOS/Blender" : "blender");
const PYTHON = process.env.PYTHON ?? "python3", WORK = process.env.ART_WORK ?? "node_modules/.cache/creatures";
const args = process.argv.slice(2), option = (name, otherwise) => { const i = args.indexOf(name); return i < 0 ? otherwise : args.splice(i, 2)[1]; };
const only = option("--only", ""), out = option("--out", "public/assets/creatures"), size = option("--size", "512"), jobs = Number(option("--jobs", "3"));
const ids = args.length ? args : readdirSync("scripts/creatures/roster").filter((f) => f.endsWith(".py") && !f.startsWith("_")).map((f) => f.slice(0, -3));

/** Shows the lines that say what happened, and everything if it goes wrong. */
const run = (command, args) => new Promise((resolve, reject) => {
  const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] }); let all = "";
  for (const s of [child.stdout, child.stderr]) { s.on("data", (d) => { all += d; }); }
  child.on("error", reject).on("exit", (code) => { console.log(code === 0 ? all.split("\n").filter((l) => /^(SCULPTED|PAINTED|PACKED|NOTE)/.test(l)).join("\n") : all.slice(-6000)); return code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`)); });
});
if ((!only || only === "paint") && ids.some((id) => existsSync(`scripts/creatures/roster/${id}.py`))) { await import("./packages.mjs"); }  // missing packages show now, not after minutes in Blender
mkdirSync(`${WORK}/ply`, { recursive: true });
const queue = [...ids];
await Promise.all(Array.from({ length: Math.min(jobs, ids.length) }, async () => {
  for (let id = queue.shift(); id; id = queue.shift()) {
    if (only !== "paint") { await run(BLENDER, ["-b", "--factory-startup", "--python-exit-code", "1", "-P", "scripts/creatures/sculpt_all.py", "--", WORK, id]); }
    if (only === "sculpt") { continue; }
    if (only === "card" || !existsSync(`scripts/creatures/roster/${id}.py`)) { await run(PYTHON, ["scripts/creatures/texture.py", WORK, "--card", id]); }
    else { await run(PYTHON, ["scripts/creatures/texture.py", WORK, "--size", size, id]); await run("node", ["scripts/creatures/pack.mjs", WORK, out, id]); }
    if (only !== "paint") { rmSync(`${WORK}/${id}.npz`); }  // 10 to 30 MB each
  }
}));
// the game asks this list who is there
if (out === "public/assets/creatures" && !only) {
  const made = readdirSync(out).filter((f) => f.endsWith(".glb")).map((f) => f.slice(0, -4)).sort();
  writeFileSync("src/client/creatureList.ts", `/** Written by \`pnpm creatures\`: whose model is in public/assets/creatures. */\nexport const CREATURES: ReadonlySet<string> = new Set([\n${made.map((id) => `  "${id}",`).join("\n")}\n]);\n`);
}
