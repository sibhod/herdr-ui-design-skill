// node tools/build-site.mjs [out folder, default _site] — the GitHub Pages showcase, as plain files. No dependencies.
// To look at it locally: node tools/build-site.mjs && npx serve _site
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), out = resolve(process.argv[2] ?? join(root, "_site"));
if (out === root || root.startsWith(out)) { console.error("Pick a folder of its own for the site."); process.exit(1); }
rmSync(out, { recursive: true, force: true });
cpSync(join(root, "site"), out, { recursive: true });
for (const d of ["runtime", "kit", "mods", "assets"]) cpSync(join(root, d), join(out, d), { recursive: true });
cpSync(join(root, "preview/fixtures.js"), join(out, "preview/fixtures.js"));
const themes = Object.fromEntries(readdirSync(join(root, "herdr-themes")).filter(f => f.endsWith(".json")).map(f => [f.slice(0, -5), JSON.parse(readFileSync(join(root, "herdr-themes", f), "utf8"))]));
writeFileSync(join(out, "themes.json"), JSON.stringify(themes));
console.log(`Built ${out}`);
