import assert from "assert";
import { ColyseusTestServer, boot } from "@colyseus/testing";

import appConfig from "../src/app.config.js";

/** One server for every test file: a second one in the same process answers each request twice. */
export let colyseus: ColyseusTestServer<typeof appConfig>;

before(async () => { colyseus = await boot(appConfig); });
after(async () => colyseus.shutdown());

export async function until(what: string, check: () => unknown) {
  for (let i = 0; i < 1000; i++) {
    if (check()) { return; }
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  assert.fail(`timed out waiting until ${what}`);
}
