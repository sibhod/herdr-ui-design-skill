// Herdr's theme derivation, ported line for line from herdr-app src/settings.rs
// (`resolve`, `mix`, `is_light` and the four presets). A theme is ~20 colors;
// every panel color comes from them, so a preview here matches the app.
const hex = n => "#" + n.toString(16).padStart(6, "0");
const num = s => parseInt(s.slice(1, 7), 16);

function mix(a, b, t) {
  return [16, 8, 0].reduce((acc, s) => {
    const x = (a >> s) & 255, y = (b >> s) & 255;
    return acc | (Math.round(x * (1 - t) + y * t) << s);
  }, 0);
}
export function isLight(color) {
  const c = typeof color === "string" ? num(color) : color;
  const ch = s => ((c >> s) & 255) / 255;
  return 0.2126 * ch(16) + 0.7152 * ch(8) + 0.0722 * ch(0) > 0.5;
}

const DARK_STATUS = ["#e5c07b", "#f0705f", "#76a8ff"];
export const PRESETS = {
  graphite: { background: "#17191d", foreground: "#d2d4d9", selection: "#394454", status: DARK_STATUS,
    ansi: ["#45484f", "#dc8c95", "#a6bd91", "#d8be87", "#96b2d7", "#b5a2ce", "#8cbdc3", "#d2d4d9", "#818793", "#f0a5ad", "#bad5a2", "#ead2a1", "#b0cbef", "#cbb7e6", "#a4d5db", "#f0f0f2"] },
  ink: { background: "#111720", foreground: "#cdd6e4", selection: "#344861", status: DARK_STATUS,
    ansi: ["#414b5a", "#e58c9a", "#89c5aa", "#d9be82", "#91b6ee", "#b9a0e2", "#85c4d0", "#cdd6e4", "#7f91a7", "#f5a5b2", "#a5dec3", "#edd39c", "#accbfa", "#d0b7f4", "#a0dce5", "#f0f5fc"] },
  moss: { background: "#151c19", foreground: "#cdd7ce", selection: "#354a40", status: DARK_STATUS,
    ansi: ["#435248", "#df978d", "#a0c4a2", "#d4bc8b", "#99b9cd", "#bba4c8", "#8bbdb5", "#cdd7ce", "#82968a", "#f1afa3", "#b8dab9", "#e9d2a5", "#b1d0e2", "#d1bddc", "#a4d6ca", "#eff5ee"] },
  paper: { background: "#ffffff", foreground: "#25272c", selection: "#cfdcf5", cursor: "#25272c", status: ["#9a6700", "#c93c2c", "#2f6fe4"],
    ansi: ["#25272c", "#c62a2a", "#1a7f37", "#8f5d00", "#1f62d0", "#7a45c8", "#0f6f74", "#5f6068", "#7b7e87", "#d1242f", "#1f883d", "#9a6700", "#0969da", "#8250df", "#1b7c83", "#111214"] },
};

/** A theme file (or preset) → every color `theme()` returns in a mod. */
export function resolve(p) {
  const bg = num(p.background), light = isLight(bg), fg = light ? 0x1b1b1e : 0xeeeeef, warm = 0xe8e8e2;
  const [working, blocked, done] = p.status ?? [p.ansi[3], p.ansi[1], p.ansi[4]];
  const t = {
    background: hex(bg), terminal_foreground: p.foreground, foreground: hex(fg), surface: hex(bg),
    canvas: hex(light ? mix(bg, warm, 0.2) : mix(bg, 0, 0.16)),
    chrome: hex(light ? mix(bg, warm, 0.6) : mix(bg, 0, 0.32)),
    popover: hex(light ? bg : mix(bg, 0xffffff, 0.06)),
    raised: hex(light ? mix(bg, 0, 0.035) : mix(bg, 0xffffff, 0.09)),
    hover: light ? "#0000000c" : "#ffffff0e",
    selected: light ? "#00000012" : "#ffffff17",
    border: light ? "#00000017" : "#ffffff18",
    input: light ? "#00000026" : "#ffffff24",
    muted: hex(mix(bg, fg, light ? 0.66 : 0.6)),
    dim: hex(mix(bg, fg, light ? 0.56 : 0.38)),
    accent: p.ansi[4], accent_foreground: hex(bg),
    solid: hex(fg), solid_foreground: hex(light ? 0xffffff : mix(bg, 0, 0.28)),
    ring: hex(mix(bg, fg, 0.7)), selection: p.selection, cursor: p.cursor ?? p.foreground,
    working, blocked, done,
    idle: hex(mix(bg, fg, 0.38)), unknown: hex(mix(bg, fg, 0.38)),
  };
  p.ansi.forEach((c, i) => { t[`ansi${i}`] = c; });
  return { ...t, ...(p.colors ?? {}) };
}
