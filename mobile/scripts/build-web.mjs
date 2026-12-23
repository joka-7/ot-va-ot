// Copies static/ into www/ and adds the Android-only script to the page.
import { cp, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const AFTER = '<script src="/config.js"></script>';

await rm(root("www"), { recursive: true, force: true });
await cp(root("../static"), root("www"), { recursive: true });
await build({ entryPoints: [root("src/native.js")], bundle: true, format: "iife", target: "chrome100", outfile: root("www/native.js") });

const page = await readFile(root("www/index.html"), "utf8");
if (!page.includes(AFTER)) throw new Error(`static/index.html no longer has ${AFTER}`);
await writeFile(root("www/index.html"), page.replace(AFTER, `${AFTER}\n  <script src="/native.js"></script>`));
