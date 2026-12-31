// The bundle the Claude Design canvas loads: window.HerdrKit.
import { mount } from "../runtime/gpui.js";
import { PRESETS, resolve, isLight } from "../runtime/theme.js";
import { preview } from "../runtime/herdr.js";
import fixtures from "../preview/fixtures.js";
import { roles, contrast, space, radius, type, height, tierOf } from "../kit/kit.js";
import { GEIST, THEMES, ASSETS, MODS, LIST, PREVIEWS } from "virtual:data";

// Herdr's own Geist file, under a name no font host can answer for: one weight, used for every weight.
const face = new FontFace("Herdr Geist", Uint8Array.from(atob(GEIST), c => c.charCodeAt(0)), { weight: "100 900" });
document.fonts.add(face); face.load().catch(() => {});

const themes = Object.fromEntries(Object.entries({ ...PRESETS, ...THEMES }).map(([n, p]) => [n, resolve(p)]));
preview.themes = themes; preview.setFixtures(fixtures);
if (PREVIEWS.length) preview.setFixtures(fixtures, Object.assign({}, ...PREVIEWS, { exec: Object.assign({}, ...PREVIEWS.map(p => p.exec)) }));
const assets = (path, url) => url ? /^data:/.test(ASSETS[path]) ? ASSETS[path] : ASSETS[path] && `data:image/svg+xml,${encodeURIComponent(ASSETS[path])}` : ASSETS[path];

/** <Mod mod="agent-deck" theme="graphite" only="rows"> runs a real mod in a box. */
function Mod({ mod: name, theme = "graphite", only }) {
  const R = window.React, node = R.useRef(null), live = R.useRef(null);
  R.useEffect(() => {
    const host = { theme: themes[theme] ?? themes.graphite, props: { only }, assets, enter: fn => preview.enter(host, fn) };
    live.current = { host, m: mount(node.current, MODS[name] ?? MODS["kit-gallery"], host, host.props) };
    return () => live.current.m.unmount();
  }, [name, only]);
  R.useEffect(() => { live.current.host.theme = themes[theme] ?? themes.graphite; live.current.m.draw(); }, [theme]);
  return R.createElement("div", { ref: node, style: { width: "100%", height: "100%" } });
}
window.HerdrKit = { Mod, mods: LIST, themes, isLight, contrast, space, radius, type, height, tierOf, roles: Object.fromEntries(Object.entries(themes).map(([n, t]) => [n, roles(t)])), onLog: preview.onLog };
