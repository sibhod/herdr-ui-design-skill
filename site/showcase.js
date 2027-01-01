// The showcase page: the kit's real mods, mounted with the same runtime as the local preview.
import { mount } from "./runtime/gpui.js";
import { PRESETS, resolve } from "./runtime/theme.js";
import { preview } from "./runtime/herdr.js";
import { roles } from "./kit/kit.js";
import fixtures from "./preview/fixtures.js";
import AgentDeck from "./mods/agent-deck/main.js";
import PullRequests from "./mods/pull-requests/main.js";
import RepoPulse from "./mods/repo-pulse/main.js";
import Gallery from "./mods/kit-gallery/main.js";

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const files = await (await fetch("themes.json")).json();
const themes = Object.fromEntries(Object.entries({ ...PRESETS, ...files }).map(([n, p]) => [n, resolve(p)]));
preview.themes = themes; preview.setFixtures(fixtures);

let theme = matchMedia("(prefers-color-scheme: dark)").matches ? "graphite" : "paper";
const asked = new URLSearchParams(location.search).get("theme");
if (themes[asked]) theme = asked;

const svgs = new Map(), live = new Set();
const assets = (path, url) => url ? `assets/${path}` : (svgs.has(path) || svgs.set(path, fetch(`assets/${path}`).then(r => r.ok ? r.text() : "")), svgs.get(path));
function show(box, Mod, props = {}, on_error) {
  const host = { theme: themes[theme], props, assets, enter: fn => preview.enter(host, fn), log: preview.log, on_error };
  const one = { host, m: mount(box, Mod, host, props) };
  live.add(one);
  return () => { one.m.unmount(); live.delete(one); };
}
preview.redraw = () => live.forEach(l => l.m.redraw());
preview.onLog((name, args) => { $("log").textContent = `${name} ${args ? JSON.stringify(args) : ""}`; });

// ——— Theme: the whole page wears it
function wear() {
  const t = themes[theme], r = roles(t), set = (k, v) => document.documentElement.style.setProperty(`--${k}`, v);
  // Herdr 98's terminal background can't carry its panel text; use the panel's ground instead.
  set("chrome", r.ground === t.background ? t.chrome : r.ground); set("ground", r.ground); set("popover", t.popover);
  set("ink", t.foreground); set("muted", r.muted); set("line", t.border); set("edge", t.input);
  set("hover", t.hover); set("selected", t.selected); set("accent", r.tones.accent.text); set("solid", t.solid); set("on-solid", t.solid_foreground);
  document.documentElement.style.colorScheme = r.dark ? "dark" : "light";
  for (const b of $("themes").children) b.setAttribute("aria-pressed", b.dataset.name === theme);
  for (const l of live) { l.host.theme = t; l.m.draw(); }
}
$("themes").append(...Object.entries(themes).map(([name, t]) => {
  const sw = el("i", {}, ...["accent", "working", "blocked"].map(k => { const d = el("b"); d.style.background = t[k]; return d; }));
  sw.style.background = roles(t).ground; sw.setAttribute("aria-hidden", "true");
  const b = el("button", { type: "button", onclick: () => { theme = name; wear(); } }, sw, name);
  b.dataset.name = name;
  return b;
}));

// ——— The window: three panels and two dividers you can drag
const PANES = [["Agents", AgentDeck], ["Pull requests", PullRequests], ["Repo", RepoPulse]], MIN = 48;
let shares = [0.24, 0.32, 0.44];
const boxes = PANES.map(() => el("div", { className: "pane" }));
const dividers = [0, 1].map(i => {
  const d = el("div", { className: "divider", tabIndex: 0 });
  d.setAttribute("role", "separator"); d.setAttribute("aria-orientation", "vertical");
  d.setAttribute("aria-label", `Resize ${PANES[i][0]} and ${PANES[i + 1][0]}`);
  const move = (from, px) => {
    const room = $("panes").clientWidth - 2, w = from.map(s => s * room), both = w[i] + w[i + 1];
    w[i] = Math.max(MIN, Math.min(both - MIN, w[i] + px)); w[i + 1] = both - w[i];
    shares = w.map(v => v / room); size();
  };
  d.onpointerdown = e => { e.preventDefault(); d.focus({ preventScroll: true }); d.setPointerCapture(e.pointerId); const x = e.clientX, from = shares; d.onpointermove = m => move(from, m.clientX - x); d.onpointerup = d.onpointercancel = () => { d.onpointermove = null; }; };
  d.onkeydown = e => { const n = e.shiftKey ? 48 : 12; if (e.key === "ArrowLeft") move(shares, -n); else if (e.key === "ArrowRight") move(shares, n); else return; e.preventDefault(); };
  return d;
});
function size() {
  const room = $("panes").clientWidth - 2;
  boxes.forEach((b, i) => { b.style.width = `${shares[i] * room}px`; });
  dividers.forEach((d, i) => { d.setAttribute("aria-valuemin", MIN); d.setAttribute("aria-valuemax", Math.round((shares[i] + shares[i + 1]) * room - MIN)); d.setAttribute("aria-valuenow", Math.round(shares[i] * room)); });
}
$("panes").append(boxes[0], dividers[0], boxes[1], dividers[1], boxes[2]);
new ResizeObserver(size).observe($("panes")); size();
const pick = i => { boxes.forEach((b, j) => b.classList.toggle("on", i === j)); [...$("tabs").children].forEach((b, j) => b.setAttribute("aria-pressed", i === j)); };
$("tabs").append(...PANES.map(([label], i) => el("button", { type: "button", onclick: () => pick(i) }, label))); pick(0);
boxes.forEach((b, i) => show(b, PANES[i][1]));

// ——— Components and widths
for (const [only, label, h] of [["status", "Status and tags", 238], ["rows", "Rows", 344], ["controls", "Controls", 444], ["figures", "Figures", 474], ["messages", "Messages", 604]]) {
  const box = el("div", { className: "box" }); box.style.height = `${h}px`;
  $("shelf").append(el("figure", {}, el("figcaption", {}, label), box)); show(box, Gallery, { only });
}
for (const [label, w] of [["Folded", 60], ["Sidebar", 240], ["Docked", 310], ["Full pane", 526]]) {
  const box = el("div", { className: "box" }); box.style.width = `${w}px`;
  $("widths").append(el("figure", {}, el("figcaption", {}, label), box)); show(box, RepoPulse);
}

// ——— The editable example: the text really is loaded as a module
const code = $("code"), kitUrl = new URL("kit/kit.js", document.baseURI).href;
let stop, turn = 0;
async function runCode() {
  const mine = ++turn, url = URL.createObjectURL(new Blob([code.value.replace(/(["'])\.\/kit\.js\1/g, JSON.stringify(kitUrl))], { type: "text/javascript" }));
  const fail = e => { $("error").textContent = String(e.message ?? e); $("error").hidden = false; };
  try {
    const { default: Mod } = await import(url);
    if (mine !== turn) return;
    if (typeof Mod !== "function") throw new Error("Export your panel as the default: export default class … extends View");
    $("error").hidden = true; stop?.(); stop = show($("result"), Mod, {}, fail);
  } catch (e) { if (mine === turn) fail(e); } finally { URL.revokeObjectURL(url); }
}
code.value = (await (await fetch("example.js")).text()).trimEnd();
let wait; code.addEventListener("input", () => { clearTimeout(wait); wait = setTimeout(runCode, 350); });
runCode();

for (const b of document.querySelectorAll("[data-copy]")) b.onclick = async () => {
  try { await navigator.clipboard.writeText(b.previousElementSibling.textContent); b.textContent = "Copied"; }
  catch { getSelection().selectAllChildren(b.previousElementSibling); b.textContent = "Selected"; }
  setTimeout(() => { b.textContent = "Copy"; }, 1600);
};
addEventListener("mouseover", e => {
  const n = e.target.closest?.("[data-tip]"), tip = $("tip");
  if (!n) { tip.style.opacity = 0; return; }
  tip.textContent = n.dataset.tip; const r = n.getBoundingClientRect();
  tip.style.left = `${Math.max(4, Math.min(r.left, innerWidth - tip.offsetWidth - 8))}px`; tip.style.top = `${r.bottom + 34 > innerHeight ? r.top - 30 : r.bottom + 6}px`; tip.style.opacity = 1;
});
wear();
