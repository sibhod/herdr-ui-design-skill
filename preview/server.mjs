#!/usr/bin/env node
// Herdr mod preview: runs real mods in the browser, with a theme picker and a resizable frame.
//   node preview/server.mjs [--mods <folder>]… [--port 4400]
// Shows the kit's own mods and yours (~/.config/herdr-app/mods, or --mods). Saving a file reloads it.
import { createServer } from "node:http";
import { existsSync, readdirSync, readFileSync, statSync, watch } from "node:fs";
import { join, dirname, extname, normalize, sep } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2), opt = name => args.flatMap((a, i) => a === name ? [args[i + 1]] : []);
const appHome = process.env.HERDR_APP_HOME ?? join(homedir(), ".config/herdr-app");
const port = Number(opt("--port")[0] ?? 4400);
const folders = [join(root, "mods"), ...(opt("--mods").length ? opt("--mods") : [join(appHome, "mods")])].filter(existsSync);
const themeDirs = [join(root, "herdr-themes"), join(appHome, "themes")].filter(existsSync);

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ttf": "font/ttf", ".otf": "font/otf", ".css": "text/css" };
const mods = () => folders.flatMap((dir, i) => readdirSync(dir, { withFileTypes: true })
  .filter(d => (d.isDirectory() || d.isSymbolicLink()) && !d.name.startsWith(".") && existsSync(join(dir, d.name, "main.js")))
  .map(d => ({ name: d.name, from: i, kit: i === 0, preview: existsSync(join(dir, d.name, "preview.js")), size: size(join(dir, d.name, "mod.json")) })));
const size = f => { try { const m = JSON.parse(readFileSync(f, "utf8")); return m.size ?? m.overlay?.width ?? null; } catch { return null; } };
const themes = () => Object.fromEntries(themeDirs.flatMap(d => readdirSync(d).filter(f => f.endsWith(".json")).flatMap(f => { try { return [[f.slice(0, -5), JSON.parse(readFileSync(join(d, f), "utf8"))]]; } catch { return []; } })));

function inside(dir, rest) {
  const file = normalize(join(dir, rest));
  return (file === dir || file.startsWith(dir + sep)) && existsSync(file) && statSync(file).isFile() ? file : null;
}
function find(path) {
  if (path === "/") return join(root, "preview/index.html");
  const parts = path.slice(1).split("/");
  if (["runtime", "preview", "kit"].includes(parts[0])) return inside(root, path);
  if (parts[0] === "mod") return folders[parts[1]] && inside(folders[parts[1]], parts.slice(2).join("/"));
  // An asset as a mod names it: "mods/<name>/icon.svg" or "icons/claude.svg", from the kit, then from the app's folder.
  if (parts[0] === "asset") {
    const rest = parts.slice(1).join("/");
    const local = parts[1] === "mods" ? folders.map(f => inside(f, parts.slice(2).join("/"))).find(Boolean) : null;
    return local ?? inside(join(root, "assets"), rest) ?? inside(appHome, rest);
  }
  return null;
}

const open = new Set();
let timer;
for (const dir of [...folders, join(root, "kit"), join(root, "runtime"), join(root, "preview"), ...themeDirs]) {
  try { watch(dir, { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(() => open.forEach(r => r.write("data: reload\n\n")), 80); }); } catch {}
}
createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path === "/events") { res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store" }); res.write("\n"); open.add(res); req.on("close", () => open.delete(res)); return; }
  if (path === "/state.json") { res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" }); return res.end(JSON.stringify({ mods: mods(), themes: themes() })); }
  const file = find(path);
  if (!file) { res.writeHead(404); return res.end("Not found"); }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
  res.end(readFileSync(file));
}).listen(port, "127.0.0.1", () => console.log(`Herdr mod preview: http://localhost:${port}\n${folders.map(f => `  mods from ${f}`).join("\n")}`));
