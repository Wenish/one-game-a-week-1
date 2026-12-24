// Frames per second of the match table with these monsters, without waiting for the screen: node scripts/art/gallery/speed.mjs <ids> [<other ids>…]
// Compare only what ran in one call: other programs and other machines change the numbers.
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";
import { createServer } from "vite";
const SANDBOX = "/opt/pw-browsers/chromium", server = await createServer({ configFile: false, server: { port: 0, hmr: false }, logLevel: "error" }); await server.listen();
const browser = await chromium.launch({ ...(existsSync(SANDBOX) ? { executablePath: SANDBOX } : { channel: "chrome" }), args: ["--enable-gpu", "--use-angle=metal", "--enable-unsafe-swiftshader", "--disable-frame-rate-limit", "--disable-gpu-vsync"] });
try {
  const rounds = process.argv.slice(2).map((ids) => ({ ids, fps: [] }));
  for (let i = 0; i < 2; i++) {
    for (const { ids, fps } of rounds) {
      const page = await browser.newPage({ viewport: { width: 1500, height: 850 } });
      await page.goto(`http://localhost:${server.httpServer.address().port}/scripts/art/gallery/index.html?view=table&ids=${ids}`); await page.waitForSelector("html[data-ready=true]", { state: "attached", timeout: 60_000 });
      fps.push(await page.evaluate(() => new Promise((done) => { let n = 0; const from = performance.now(), step = () => { n++; const t = performance.now() - from; if (t > 4000) { done((n / t) * 1000); } else { requestAnimationFrame(step); } }; requestAnimationFrame(step); }))); await page.close();
    }
  }
  for (const { ids, fps } of rounds) { console.log(`${ids.split(",").length} × ${ids.slice(0, 60)}: ${fps.map((f) => f.toFixed(0)).join(", ")} frames per second`); }
} finally { await browser.close(); await server.close(); }
