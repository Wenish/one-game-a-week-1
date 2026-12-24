// Measures the finished creatures: pnpm creatures:check [id…]. Says what is over a limit, and what isn't wrong but worth a look.
// What only an eye can judge is in Documentation/CreatureArt/QUALITY_ASSURANCE.md.
import { readdirSync, readFileSync } from "node:fs";

const DIR = "public/assets/creatures", ids = process.argv.length > 2 ? process.argv.slice(2) : readdirSync(DIR).map((f) => f.replace(".glb", ""));
/** [what, lowest, highest, is it an error?] */
const LIMITS = [["KB", 0, 120, true], ["points", 800, 6000, true], ["tall", 0.55, 1.46, true], ["foot", -0.05, 0.45, true], ["wide", 0.3, 1.5, false], ["light", 0, 0.22, false], ["dark", 0.08, 0.75, false], ["value", 0.28, 0.75, false], ["covered", 0.45, 1, false], ["islands", 1, 330, false]];
let wrong = 0, total = 0;
console.log(["creature".padEnd(18), ...LIMITS.map(([name]) => name.padStart(8))].join(""));
for (const id of ids) {
  const file = readFileSync(`${DIR}/${id}.glb`), { nodes, accessors, meshes } = JSON.parse(file.toString("utf8", 20, 20 + file.readUInt32LE(12)));
  const { translation: t, scale: s, extras = {} } = nodes.find(({ mesh }) => mesh !== undefined), { min, max, count } = accessors[meshes[0].primitives[0].attributes.POSITION], at = (v, k) => v[k] * s[k] + t[k];
  const seen = { ...extras, KB: file.length / 1024, points: count, tall: at(max, 1), foot: at(min, 1), wide: Math.max(at(max, 0) - at(min, 0), at(max, 2) - at(min, 2)) };
  // things on the table may be small and simple, and may sit in it
  const prop = id.startsWith("prop-");
  total += file.length;
  const cells = LIMITS.map(([name, low, high, error]) => { const x = seen[name], bad = !(x >= low && x <= high) && !(prop && !["KB", "wide"].includes(name)); wrong += bad && error ? 1 : 0; return `${bad ? (error ? "!" : "?") : ""}${x >= 20 ? Math.round(x) : x?.toFixed(2)}`.padStart(8); });
  console.log(id.padEnd(18) + cells.join(""));
}
console.log(`${ids.length} creatures, ${(total / 1024 / 1024).toFixed(2)} MB, ${Math.round(total / 1024 / ids.length)} KB each on average (goal: 92). ! is over a limit, ? is worth a look.`);
process.exit(wrong ? 1 : 0);
