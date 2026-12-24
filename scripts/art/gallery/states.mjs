// Takes pictures of the real game in its important states, for looking at them side by side with the ones in
// Documentation/ArtDirection/images: node scripts/art/gallery/states.mjs <folder> [cafe] [match]
// Two browsers play on a server of their own, whose database lies in a temporary folder, with coins and cards to look at.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const [out = ".smoke/states", ...only] = process.argv.slice(2);
const wants = (part) => only.length === 0 || only.includes(part);
mkdirSync(out, { recursive: true });
const state = mkdtempSync(join(tmpdir(), "moonhold-"));
process.env.STATE_DIRECTORY = state;

const SANDBOX_CHROMIUM = "/opt/pw-browsers/chromium";
const BROWSER = existsSync(SANDBOX_CHROMIUM) ? { executablePath: SANDBOX_CHROMIUM } : { channel: "chrome" };
const WIDTH = 1280, HEIGHT = 720;

const server = await createServer({ server: { port: 0, hmr: false }, logLevel: "error" });
await server.listen();
const { port } = server.httpServer.address();
const { CARDS } = await server.ssrLoadModule("/src/shared/cards.ts");
const { freshProfile, starterDeck, addCopy } = await server.ssrLoadModule("/src/shared/collection.ts");

/** A guest with a starter deck, coins, and one or two of most cards, some of them worn and some graded. */
function guest(key, planets) {
  const profile = { ...freshProfile(), starter: true, coins: 5000, packs: 2, stamps: 3 };
  Object.keys(CARDS).forEach((id, i) => {
    if (i % 5 === 4) { return; }
    for (let n = 0; n <= i % 2; n++) { addCopy(profile, id, { id: i * 10 + n, grade: 1 + ((i * 7 + n * 3) % 10), graded: i % 3 === 0 }); }
  });
  const deck = starterDeck(planets);
  Object.assign(profile, Array.isArray(deck) ? { deck } : deck);
  for (const id of profile.deck) { if (!profile.cards[id]) { addCopy(profile, id, { id: 9000 + Math.floor(Math.random() * 1000), grade: 8, graded: false }); } }
  const db = new DatabaseSync(join(state, "game.db"));
  db.exec("PRAGMA busy_timeout = 4000");
  db.prepare("INSERT OR REPLACE INTO players VALUES (?, ?)").run(createHash("sha256").update(key).digest("hex"), JSON.stringify(profile));
  db.close();
}
await server.ssrLoadModule("/src/storage.ts").catch(() => {});

const browser = await chromium.launch({ ...BROWSER, args: ["--enable-unsafe-swiftshader", "--enable-gpu", "--use-angle=metal", "--mute-audio"] });
const problems = [];
async function open(n, planets) {
  const key = String(n).repeat(48);
  guest(key, planets);
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT } });
  await context.addInitScript((guest) => localStorage.setItem("moonhold-key", JSON.stringify({ guest })), key);
  const page = await context.newPage();
  page.on("pageerror", (err) => problems.push(`${n}: ${err.message}`));
  page.on("console", (msg) => { if (msg.type() === "error" && !msg.location().url.includes("favicon")) { problems.push(`${n}: ${msg.text()} ${msg.location().url}`); } });
  await page.goto(`http://localhost:${port}/`);
  await page.waitForSelector("html[data-ready=true]", { state: "attached", timeout: 120_000 });
  await page.waitForTimeout(1500);
  return page;
}
const shot = async (page, name) => { await page.screenshot({ path: join(out, `${name}.png`) }); console.log("Saved", name); };
const hold = async (page, key, ms) => { await page.keyboard.down(key); await page.waitForTimeout(ms); await page.keyboard.up(key); await page.waitForTimeout(400); };
const drag = async (page, from, to) => {
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 4 });
  await page.mouse.move(...to, { steps: 4 });
  await page.mouse.up();
};

try {
  if (wants("cafe")) {
    const loading = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
    await loading.goto(`http://localhost:${port}/`, { waitUntil: "commit" });
    await loading.waitForTimeout(500);
    await shot(loading, "loading");
    await loading.close();
    const page = await open(1, ["vitrix", "cindra"]);
    await shot(page, "cafe");
    await page.mouse.click(WIDTH - 145, HEIGHT - 49);
    await page.waitForTimeout(2500);
    await shot(page, "collection");
    await page.mouse.click(420, 330);
    await page.waitForTimeout(1000);
    await shot(page, "collection-card");
    await page.keyboard.press("Escape");
    await page.mouse.click(WIDTH - 360, 44);
    await page.waitForTimeout(700);
    await shot(page, "account");
    await page.keyboard.press("Escape");
    await page.mouse.click(WIDTH - 471, 44);
    await page.waitForTimeout(500);
    await shot(page, "sound");
    await page.keyboard.press("Escape");
    await hold(page, "KeyW", 2600);
    await shot(page, "cashier");
    await page.keyboard.press("Space");
    await page.waitForTimeout(900);
    await shot(page, "boosters");
    await page.keyboard.press("Space");
    await page.waitForTimeout(2200);
    await shot(page, "booster-closed");
    await page.keyboard.press("Space");
    await page.waitForTimeout(1500);
    await page.keyboard.press("Space");
    await page.waitForTimeout(2500);
    await shot(page, "booster-open");
    await page.close();
  }
  if (wants("match")) {
    const pages = [await open(2, ["vitrix", "cindra"]), await open(3, ["mosshara", "nocthra"])];
    for (const page of pages) { await page.keyboard.press("Space"); await page.waitForTimeout(900); }
    await Promise.all(pages.map((page) => page.waitForSelector("html[data-connected=true]", { state: "attached", timeout: 60_000 })));
    await pages[0].waitForTimeout(4000);
    await shot(pages[0], "match-start");
    // both try to play every card and to move onto every moon, whoever's turn it is: what isn't allowed is refused
    for (let round = 0; round < 4; round++) {
      for (const page of pages) {
        for (const x of [480, 560, 640, 720, 800]) { await drag(page, [x, HEIGHT - 60], [x, HEIGHT * 0.6]); await page.waitForTimeout(120); }
        await page.waitForTimeout(500);
        for (const x of [500, 570, 640, 710, 780]) { await drag(page, [x, HEIGHT * 0.66], [x < 640 ? 460 : 820, HEIGHT * 0.46]); await page.waitForTimeout(120); }
        await page.waitForTimeout(700);
        if (round > 0) { await shot(page, `match-${round}-${pages.indexOf(page) + 1}`); }
        await page.keyboard.press("Space");
        await page.waitForTimeout(500);
      }
      for (const page of pages) { await page.keyboard.press("Space"); await page.waitForTimeout(700); }
    }
    await pages[0].mouse.move(640, HEIGHT - 60);
    await pages[0].waitForTimeout(500);
    await shot(pages[0], "match-hand");
  }
} catch (err) { problems.push(err.message); } finally {
  await browser.close();
  await server.close();
  rmSync(state, { recursive: true, force: true });
}
if (problems.length) { console.error([...new Set(problems)].join("\n")); }
process.exit(problems.length ? 1 : 0);
