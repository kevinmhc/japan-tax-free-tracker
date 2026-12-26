/**
 * Cloudflare Pages build. Copies the static site into an output folder and
 * adds the staging UAT script there only. Does not edit the repository root.
 *
 *   node staging/build.mjs
 *   node staging/build.mjs /path/to/output
 *
 * Cloudflare Pages: build command `node staging/build.mjs`, output `staging/dist`.
 * No Pages Functions. No tokens.
 */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(process.argv[2] || resolve(root, "staging", "dist"));

if (out === root) {
  throw new Error("Refusing to write the staging build over the repository root.");
}

const SITE_FILES = [
  "index.html",
  "app.js",
  "receipt-parser.js",
  "workflow-engine.js",
  "companion.js", "companion.css", "sw.js",
  "i18n.js",
  "operators-data.js",
  "jsqr.js",
  "styles.css",
  "manifest.webmanifest",
  "favicon.ico",
  "favicon.png",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  ".nojekyll"
];

const sourceHtml = readFileSync(resolve(root, "index.html"), "utf8");
if (sourceHtml.includes("staging-uat.js") || sourceHtml.includes("staging/uat.js")) {
  throw new Error("Repository root index.html must not reference the staging script.");
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const name of SITE_FILES) {
  copyFileSync(resolve(root, name), resolve(out, name));
}
copyFileSync(resolve(root, "staging", "uat.js"), resolve(out, "staging-uat.js"));
copyFileSync(resolve(root, "tests", "fixtures", "jtr-qr.png"), resolve(out, "jtr-qr.png"));

const published = sourceHtml.replace(
  "</body>",
  '<script src="staging-uat.js"></script>\n</body>'
);
if (published === sourceHtml) {
  throw new Error("Could not inject the staging script into the publish copy.");
}
writeFileSync(resolve(out, "index.html"), published);

const publishedHtml = readFileSync(resolve(out, "index.html"), "utf8");
const publishedSw = readFileSync(resolve(out, "sw.js"), "utf8");
const referenced = [
  ...publishedHtml.matchAll(/(?:href|src)="([^"]+)"/g),
  ...publishedSw.matchAll(/"([^"]+\?v=\d+|\.\/|index\.html|manifest\.webmanifest|[^"]+\.(?:png|ico))"/g)
].map(match => match[1] === "./" ? "index.html" : match[1].split("?")[0]).filter(name => name && !name.startsWith("http") && name !== "staging-uat.js");
for (const name of new Set(referenced)) {
  try {
    readFileSync(resolve(out, name));
  } catch {
    throw new Error("Staging build is missing referenced asset: " + name);
  }
}
if (!publishedHtml.includes("receipt-parser.js?v=10") || !publishedSw.includes("receipt-parser.js?v=10")) {
  throw new Error("Staging build must publish receipt-parser.js?v=10 in index.html and sw.js.");
}
console.log("Staging publish folder:", out);
