#!/usr/bin/env node
// new <name> · sync · install <name>
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), mods = join(root, "mods"), [cmd, name] = process.argv.slice(2);
const stop = m => { console.error(m); process.exit(1); };
if (["new", "install"].includes(cmd) && !/^[a-z][a-z0-9-]*$/.test(name ?? "")) stop(`Usage: node tools/kit.mjs ${cmd} <name>   (lowercase letters, digits, dashes)`);

if (cmd === "sync") {
  for (const m of readdirSync(mods)) if (existsSync(join(mods, m, "kit.js"))) { copyFileSync(join(root, "kit/kit.js"), join(mods, m, "kit.js")); console.log(`updated mods/${m}/kit.js`); }
} else if (cmd === "new") {
  const dir = join(mods, name);
  if (existsSync(dir)) stop(`mods/${name} already exists`);
  mkdirSync(dir, { recursive: true });
  copyFileSync(join(root, "kit/kit.js"), join(dir, "kit.js"));
  writeFileSync(join(dir, "mod.json"), '{ "place": "right", "size": 340 }\n');
  const cls = name.replace(/(^|-)(\w)/g, (_, _d, c) => c.toUpperCase());
  writeFileSync(join(dir, "main.js"), `import { View } from "gpui-kit";
import { spaces, theme, run } from "herdr";
import { kit } from "./kit.js";

export default class ${cls} extends View {
  render() {
    const ui = kit(theme(), { width: this.width });
    const list = spaces();
    const measure = el => el.on_size_change((size, cx) => { this.width = size.width; cx.notify(); });
    const open = s => () => run("space.select", { id: s.id });
    if (ui.tier === "rail") return measure(ui.rail("${name}", list.map(s => ({ id: \`rail-\${s.id}\`, tip: s.name, selected: s.active,
      marks: ui.tile(s.name[0].toUpperCase(), { tone: "accent" }), on_click: open(s) }))));
    return measure(ui.panel("${name}", [
      ui.header({ title: "Spaces", count: list.length }),
      list.length ? ui.scroll("list", list.map(s => ui.row(\`space-\${s.id}\`, {
        lead: ui.tile(s.name[0].toUpperCase(), { tone: "accent" }), title: s.name, detail: s.branch ?? s.folder,
        trail: s.status ? ui.status(s.status) : null, selected: s.active, on_click: open(s),
      }))) : ui.empty("folder", "No spaces", "Open one with the + button."),
    ]));
  }
}
`);
  console.log(`made mods/${name}\npreview: node preview/server.mjs, then http://localhost:4400/?mod=${name}`);
} else if (cmd === "install") {
  const from = join(mods, name), to = join(process.env.HERDR_APP_HOME ?? join(homedir(), ".config/herdr-app"), "mods", name);
  if (!existsSync(from)) stop(`There is no mods/${name}`);
  if (existsSync(to)) stop(`${to} already exists. Remove or rename it first.`);
  cpSync(from, to, { recursive: true });
  console.log(`installed ${to}\nnow run: herdr-app check ${to}`);
} else stop("Usage: node tools/kit.mjs new <name> | sync | install <name>");
