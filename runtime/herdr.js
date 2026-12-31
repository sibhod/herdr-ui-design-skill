// The `herdr` module for previews: the same functions a mod gets in the app,
// answering from fixtures. Commands aren't run; they're reported to the page.
import { PRESETS, resolve, isLight } from "./theme.js";

let current = null;
let fixtures = { spaces: [], agents: [], panes: [], terminals: [], exec: {} };
const store = new Map();
const listeners = new Set();
export const preview = {
  setFixtures(f, more = {}) { fixtures = { ...fixtures, ...f, ...more, exec: { ...f.exec, ...more.exec } }; },
  onLog(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  log(name, args) { for (const fn of listeners) fn(name, args); },
  enter(host, fn) { const before = current; current = host; try { return fn(); } finally { current = before; } },
  themes: {},
};
const none = () => null;
const base = () => current?.theme ?? resolve(PRESETS.graphite);

export const theme = () => base();
export const themes = () => Object.entries(preview.themes).map(([name, colors]) => ({ name, light: isLight(colors.background), colors }));
export const props = () => current?.props ?? {};
export const settings = () => ({ zoom: 1, font_size: 13, font_family: "JetBrains Mono", ui_font: "Geist", dark: !isLight(base().background), ...(fixtures.settings ?? {}) });
export const spaces = () => fixtures.spaces;
export const agents = () => fixtures.agents;
export const panes = () => fixtures.panes;
export const terminals = () => fixtures.terminals;
export const machines = () => [{ name: null, layout: "ready" }];
export const focused = () => fixtures.focused ?? null;
export const window = () => ({ platform: "macos", titlebar: "none", buttons: false, maximized: false, fullscreen: true, active: true, visible: true });
export const layout = () => ({ id: "root", type: "row", children: [{ id: "sidebar", type: "column", size: { px: 268 }, children: [] }] });
export const layoutOptions = () => ({ pane_gaps: "off", sidebar_button: "rail", space_marks: "color", helpers: "show" });
export const layouts = () => ["main"];
export const keys = () => [];
export const commands = () => [];
export const updates = () => ({ app: { version: "0.1.21", available: null, ready: null }, core: {}, notes: [], mode: "auto" });
export const placement = () => current?.placement ?? null;
export const checking = () => false;
export const home = () => "/Users/you";
export const appHome = () => "/Users/you/.config/herdr-app";
export const shared = key => store.get(key);
export const setShared = (key, value) => { store.set(key, value); preview.redraw?.(); return null; };
export const run = (name, args) => { preview.log(name, args); return null; };
export const openOverlay = options => { preview.log("openOverlay", { mod: options?.mod, kind: options?.kind }); return "overlay"; };
export const closeOverlay = id => { preview.log("closeOverlay", { id }); return null; };
export const notify = n => { preview.log("notify", n); return null; };

/** fixtures.exec: { "git log": "stdout" | {code,stdout,stderr} | (args, options) => either } — longest matching prefix wins. */
export async function exec(command, args = [], options = {}) {
  const line = [command, ...args].join(" ");
  const key = Object.keys(fixtures.exec).filter(k => line.startsWith(k) || `${line} `.includes(` ${k} `)).sort((a, b) => b.length - a.length)[0];
  if (key === undefined) { preview.log("exec (no fixture)", { line }); return { code: 1, stdout: "", stderr: `No fixture for: ${line}` }; }
  const answer = typeof fixtures.exec[key] === "function" ? fixtures.exec[key](args, options) : fixtures.exec[key];
  return typeof answer === "string" ? { code: 0, stdout: answer, stderr: "" } : { code: 0, stdout: "", stderr: "", ...answer };
}
export const hc = args => exec("hc", args);
export const readTextFile = async path => fixtures.files?.[path] ?? null;
export const writeTextFile = async () => null;
export const watchFolder = () => { let end; const p = new Promise(r => { end = r; }); p.cancel = () => end([]); return p; };
export const nextCommand = () => new Promise(() => {});
export const nextSystemNotificationClick = () => new Promise(() => {});
export const knownAgents = async () => [];
export const pickFolder = async () => null, pickFiles = async () => null;
export const setAgentOrder = none, setBadge = none, setWindowTitle = none, systemNotify = none, withdrawSystemNotification = none, playSound = none, presentUpdateNotes = none, terminalRows = none;
export const fonts = () => ["Geist", "JetBrains Mono"];
export const telemetry = () => ({ enabled: false, setting: false, off_because: null });
const closed = async () => { throw new Error("Feedback isn't available in the preview."); };
export { closed as feedbackPreview, closed as feedbackPasteImage, closed as feedbackPickImages, closed as feedbackAttachImages, closed as feedbackClearImages, closed as sendFeedback };
