// bun tools/build-canvas.mjs <canvas project folder> [mod folder…]
// Fills a Claude Design canvas's project/ folder: the four artboards, canvas.json (only if there is none)
// and kit/herdr-kit.js with the runtime, themes, icons and mods. Mod folders you name come first in the
// Playground; with none, it holds the kit's sample panels. Each mod's preview.js is merged into the sample data.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), [out, ...given] = process.argv.slice(2);
if (!out) { console.error("Usage: bun tools/build-canvas.mjs <canvas project folder> [mod folder…]"); process.exit(1); }
const folders = [...(given.length ? given.map(g => resolve(g)) : ["agent-deck", "pull-requests", "repo-pulse"].map(n => join(root, "mods", n))), join(root, "mods/kit-gallery")];
for (const f of folders) if (!existsSync(join(f, "main.js"))) { console.error(`No main.js in ${f}`); process.exit(1); }
const samples = ["agent-deck", "repo-pulse"].map(n => join(root, "mods", n)); // the "Every size" artboard shows these
const all = [...new Set([...folders, ...samples])];

const files = (dir, ext) => Object.fromEntries(readdirSync(dir).filter(f => f.endsWith(ext)).map(f => [f, readFileSync(join(dir, f), "utf8")]));
const THEMES = Object.fromEntries(Object.entries(files(join(root, "herdr-themes"), ".json")).map(([f, s]) => [f.slice(0, -5), JSON.parse(s)]));
const ASSETS = Object.fromEntries(["mods/workspace-chrome", "icons"].flatMap(d => Object.entries(files(join(root, "assets", d), ".svg")).map(([f, s]) => [`${d}/${f}`, s])));
for (const f of all) for (const n of readdirSync(f, { recursive: true }).map(n => String(n).replaceAll("\\", "/"))) {
  const type = { svg: "", png: "image/png", jpg: "image/jpeg", webp: "image/webp" }[n.split(".").pop()];
  if (type === undefined) continue;
  ASSETS[`mods/${basename(f)}/${n}`] = type ? `data:${type};base64,${readFileSync(join(f, n)).toString("base64")}` : readFileSync(join(f, n), "utf8");
}
const LIST = folders.map(f => {
  let m = {}; try { m = JSON.parse(readFileSync(join(f, "mod.json"), "utf8")); } catch {}
  const id = basename(f), words = id.replaceAll("-", " ");
  return { id, label: id === "kit-gallery" ? "Every component" : words[0].toUpperCase() + words.slice(1), w: m.size ?? m.overlay?.width ?? 368 };
});
const j = JSON.stringify, previews = all.filter(f => existsSync(join(f, "preview.js")));
const data = `${all.map((f, i) => `import M${i} from ${j(join(f, "main.js"))};`).join("\n")}
${previews.map((f, i) => `import P${i} from ${j(join(f, "preview.js"))};`).join("\n")}
export const MODS = { ${all.map((f, i) => `${j(basename(f))}: M${i}`).join(", ")} }, PREVIEWS = [${previews.map((_, i) => `P${i}`).join(", ")}], LIST = ${j(LIST)}, GEIST = "${readFileSync(join(root, "assets/fonts/Geist.ttf")).toString("base64")}", THEMES = ${j(THEMES)}, ASSETS = ${j(ASSETS)};`;

const alias = { "gpui-kit": "runtime/gpui.js", "gpui-base": "runtime/gpui.js", gpui: "runtime/gpui.js", herdr: "runtime/herdr.js" };
const built = await Bun.build({ entrypoints: [join(root, "tools/canvas-entry.js")], format: "iife", minify: true, target: "browser",
  plugins: [{ name: "herdr", setup(b) {
    b.onResolve({ filter: /^(gpui-kit|gpui-base|gpui|herdr)$/ }, a => ({ path: join(root, alias[a.path]) }));
    b.onResolve({ filter: /^virtual:data$/ }, () => ({ path: "data", namespace: "v" }));
    b.onLoad({ filter: /.*/, namespace: "v" }, () => ({ contents: data, loader: "js", resolveDir: root }));
  } }] });
if (!built.success) { console.error(built.logs); process.exit(1); }
mkdirSync(join(out, "kit"), { recursive: true });
for (const f of readdirSync(join(root, "canvas"))) {
  if (f !== "canvas.json") copyFileSync(join(root, "canvas", f), join(out, f));
  else if (!existsSync(join(out, f))) writeFileSync(join(out, f), readFileSync(join(root, "canvas", f), "utf8").replace(/"at": "[^"]*"/, `"at": "${new Date().toISOString()}"`));
}
const text = await built.outputs[0].text();
writeFileSync(join(out, "kit/herdr-kit.js"), text);
console.log(`${out}: ${LIST.map(m => m.id).join(", ")} (${(text.length / 1024).toFixed(0)} KB)`);
