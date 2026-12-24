// The npm packages pack.mjs needs. Only who builds models needs them, so they aren't in package.json: like the Python ones they're
// in a folder outside the repository, ART_NODE. How to set it up is in Documentation/CreatureArt/3D_ASSET_PIPELINE.md.
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const folder = resolve(process.env.ART_NODE ?? join(homedir(), "moonhold-art")), { resolve: find } = createRequire(join(folder, "from-here.js"));
const load = async (name) => {
  let file;
  try { file = find(name); } catch { throw new Error(`${name} isn't in ${folder}. Install what packs the models outside the repository, and set ART_NODE if it's another folder:\n  npm install --prefix ${folder} @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 meshoptimizer@1.3.0`); }
  return import(pathToFileURL(file).href);
};
export const [core, extensions, meshopt] = [await load("@gltf-transform/core"), await load("@gltf-transform/extensions"), await load("meshoptimizer")];
