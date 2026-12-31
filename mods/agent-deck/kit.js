// Herdr design kit: components for Herdr mods.
// Copy this file into your mod's folder and import it: a mod can only import its own files.
//
//   import { kit } from "./kit.js";
//   const ui = kit(theme(), { width: this.width });
//
// Every color comes from theme(), so a panel follows whatever theme is on.
import { div, svg, image } from "gpui-kit";
import { h_flex, v_flex, Input } from "gpui-base";

/**
 * @typedef {import("gpui-kit").Element} El
 * @typedef {"neutral"|"accent"|"blocked"|"working"|"done"|"good"|"bad"|"special"} Tone
 * @typedef {"blocked"|"working"|"done"|"idle"} Status
 * @typedef {(event: any, cx: import("gpui-kit").Context) => void} Press
 */

// ——— Scale ———
export const space = { hair: 2, tight: 4, snug: 6, base: 8, roomy: 12, wide: 16, gap: 24 };
export const radius = { tag: 4, control: 6, row: 7, card: 10 };
export const type = { figure: 22, title: 13, body: 13, label: 11.5, micro: 10.5 };
export const height = { row: 30, row_tall: 46, control: 26, header: 40, section: 28 };
export const MONO = "JetBrains Mono";
const ICONS = "mods/workspace-chrome/";

/** Where a layout changes shape. Below 160 is Herdr's own folded sidebar. */
export const tierOf = width => !width ? "regular" : width < 160 ? "rail" : width < 300 ? "narrow" : width < 520 ? "regular" : "wide";

// ——— Color ———
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
/** @param {string} a @param {string} b @param {number} amount @returns {any} */
export function mix(a, b, amount) {
  const to = rgb(b);
  return "#" + rgb(a).map((v, i) => Math.round(v + (to[i] - v) * amount).toString(16).padStart(2, "0")).join("");
}
function luminance(c) {
  const [r, g, b] = rgb(c).map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const made = new Map();
/** Roles the kit adds on top of theme(): the same colors, checked for 4.5:1 where text sits. */
export function roles(t) {
  const id = [t.background, t.surface, t.popover, t.foreground, t.muted, t.dim, t.accent, t.blocked, t.working, t.done, t.ansi1, t.ansi2, t.ansi5].join();
  if (made.has(id)) return made.get(id);
  // A theme can pair its terminal background with ink that only suits its panels (Herdr 98 does).
  const ground = [t.background, t.surface, t.popover].find(c => contrast(c, t.foreground) >= 4.5) ?? t.background;
  const dark = luminance(ground) < 0.18, ink = dark ? "#ffffff" : "#000000";
  const card = mix(ground, ink, dark ? 0.04 : 0.022);
  const readable = (color, on = [ground, card]) => {
    for (let i = 0; i <= 40; i++) {
      const c = i ? mix(color, ink, i / 40) : color;
      if (on.every(b => contrast(c, b) >= 4.5)) return c;
    }
    return ink;
  };
  const tone = color => {
    const fill = mix(card, color, dark ? 0.16 : 0.11);
    return { mark: color, fill, line: mix(card, color, 0.34), text: readable(color, [ground, card, fill]) };
  };
  const made_ = {
    dark, ground, card,
    ink: t.foreground, muted: readable(t.muted), faint: readable(t.dim),
    line: t.border, line_strong: t.input, track: mix(ground, ink, dark ? 0.12 : 0.1),
    tones: {
      neutral: { mark: t.idle, fill: mix(card, ink, dark ? 0.08 : 0.05), line: mix(card, ink, 0.16), text: readable(t.muted, [ground, card, mix(card, ink, 0.08)]) },
      accent: tone(t.accent), blocked: tone(t.blocked), working: tone(t.working), done: tone(t.done),
      good: tone(t.ansi2), bad: tone(t.ansi1), special: tone(t.ansi5),
    },
  };
  made.set(id, made_);
  return made_;
}

const STATUS = {
  blocked: { word: "Needs you", tone: "blocked" }, working: { word: "Working", tone: "working" },
  done: { word: "Done", tone: "done" }, idle: { word: "Idle", tone: "neutral" },
};
export const urgency = s => ({ blocked: 4, done: 3, working: 2, idle: 1 })[s] ?? 0;

export function age(ms) {
  const m = Math.floor(ms / 60000);
  return m < 1 ? "now" : m < 60 ? `${m}m` : m < 1440 ? `${Math.floor(m / 60)}h` : `${Math.floor(m / 1440)}d`;
}

/** @param {Record<string, any>} t theme()
 * @param {{ width?: number }} [size] the panel's own width, from on_size_change */
export function kit(t, { width } = {}) {
  const c = /** @type {any} */ (roles(t)), tier = tierOf(width);
  const tone = name => c.tones[name] ?? c.tones.neutral;
  const list = v => (Array.isArray(v) ? v : [v]).filter(e => e !== null && e !== undefined && e !== false);
  /** @param {El} el @param {Press} on_click @returns {El} */
  const press = (el, on_click) => el.cursor_pointer()
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_click((e, cx) => { cx.stop_propagation(); on_click(e, cx); });

  const ui = {
    t, c, tier, tone,

    // ——— Frame ———
    /** The panel's root: fills its block.
     * @param {string} id @param {any} children */
    panel(id, children) {
      return v_flex().id(id).size_full().min_h(0).overflow_hidden().bg(c.ground).text_color(c.ink)
        .text_size(type.body).line_height(1.45).children(list(children));
    },
    /** The scrolling part between a header and a footer.
     * @param {string} id @param {any} children @param {{ pad?: boolean }} [o] */
    scroll(id, children, { pad = true } = {}) {
      return v_flex().id(id).flex_1().min_h(0).overflow_y_scroll()
        .when(pad, el => el.px(space.base).pb(space.roomy)).children(list(children));
    },
    /** @param {{ title: string, count?: number, meta?: string, actions?: any }} o */
    header({ title, count, meta, actions = [] }) {
      return h_flex().h(height.header).flex_none().pl(space.wide).pr(space.base).gap(space.base).items_center()
        .child(div().min_w(0).truncate().font_semibold().child(title))
        .when(count !== undefined, el => el.child(ui.mono(String(count), { color: c.faint })))
        .child(div().flex_1())
        .when(Boolean(meta) && tier !== "narrow", el => el.child(div().flex_none().text_size(type.label).text_color(c.faint).child(meta)))
        .children(list(actions));
    },
    footer(children) {
      return h_flex().flex_none().min_h(44).px(space.roomy).py(space.base).gap(space.base).items_center()
        .border_t(1).border_color(c.line).children(list(children));
    },
    /** A quiet heading over rows. With on_toggle it folds.
     * @param {string} id @param {string} title @param {{ count?: number, tone?: Tone, open?: boolean, on_toggle?: Press, action?: El }} [o] */
    section(id, title, { count, tone: name, open = true, on_toggle, action } = {}) {
      return h_flex().id(id).h(height.section).mt(space.snug).px(space.base).gap(space.snug).flex_none().items_center()
        .rounded(radius.row).text_size(type.label)
        .when(Boolean(on_toggle), el => press(el, on_toggle).hover(s => s.bg(t.hover)))
        .child(div().min_w(0).truncate().font_medium().text_color(name ? tone(name).text : c.muted).child(title))
        .when(count !== undefined, el => el.child(ui.mono(String(count), { color: c.faint })))
        .child(div().flex_1())
        .when(Boolean(action), el => el.child(action))
        .when(Boolean(on_toggle), el => el.child(ui.icon(open ? "chevron-down" : "chevron-right", { size: 13 })));
    },
    /** A raised block for the one thing that needs attention, or a group of figures.
     * @param {any} children @param {{ tone?: Tone, gap?: number, pad?: number }} [o] */
    card(children, { tone: name, gap = space.base, pad = space.roomy } = {}) {
      return v_flex().flex_none().p(pad).gap(gap).rounded(radius.card).border(1)
        .border_color(name ? tone(name).line : c.line).bg(c.card).children(list(children));
    },
    /**
     * The folded panel: one mark per line, the words in tooltips. Return it early when `ui.tier === "rail"`.
     * @param {string} id @param {{ id: string, tip: string, marks: any, selected?: boolean, on_click?: Press }[]} items
     */
    rail(id, items) {
      return ui.panel(id, v_flex().id(`${id}-rail`).flex_1().min_h(0).overflow_y_scroll().py(space.base).gap(space.tight).items_center()
        .children(items.map(it => h_flex().id(it.id).w(38).h(28).flex_none().gap(space.tight).items_center().justify_center().rounded(radius.row).tooltip(it.tip)
          .when(Boolean(it.selected), el => el.bg(t.selected))
          .when(Boolean(it.on_click), el => press(el, it.on_click).hover(s => s.bg(t.hover)))
          .children(list(it.marks)))));
    },
    divider() { return div().h(1).flex_none().bg(c.line); },

    // ——— Text ———
    mono(text, { color = c.muted, size = type.label } = {}) {
      return div().flex_none().font_family(MONO).text_size(size).text_color(color).whitespace_nowrap().child(text);
    },
    label(text) { return div().text_size(type.label).text_color(c.muted).child(text); },
    text(text, { color = c.ink } = {}) { return div().min_w(0).text_color(color).child(text); },
    icon(name, { size = 15, color = c.faint } = {}) {
      return svg(name.includes("/") ? name : `${ICONS}${name}.svg`).size(size).flex_none().text_color(color);
    },
    /** A program's own icon, from agents()/panes()/terminals(). */
    program(program, size = 16) {
      if (!program?.icon) return ui.icon("terminal", { size });
      return program.tint ? svg(program.icon).size(size).flex_none().text_color(c.ink) : image(program.icon).size(size).flex_none();
    },

    // ——— Status ———
    /** Shape first, then color: spinner, pill, filled dot, ring.
     * @param {Status} status @param {{ label?: boolean }} [o] */
    status(status, { label = false } = {}) {
      const s = STATUS[status] ?? STATUS.idle, k = tone(s.tone);
      const slot = h_flex().size(14).flex_none().items_center().justify_center();
      const dot = div().size(8).rounded_full();
      const mark = status === "working" ? slot.child(svg(`${ICONS}spinner.svg`).size(12).text_color(k.mark).spin(900))
        : status === "blocked" ? slot.rounded_full().bg(k.mark).text_color(contrast(k.mark, "#000000") > 7 ? "#000000" : "#ffffff").text_size(10).line_height(1).font_bold().child("!")
        : status === "done" ? slot.child(dot.bg(k.mark))
        : slot.child(dot.border(1.5).border_color(c.faint));
      return label ? h_flex().flex_none().gap(space.snug).items_center().child(mark)
        .child(div().text_size(type.label).text_color(k.text).child(s.word)) : mark;
    },
    /** @param {string} text @param {{ tone?: Tone, icon?: string }} [o] */
    badge(text, { tone: name = "neutral", icon } = {}) {
      const k = tone(name);
      return h_flex().h(18).px(space.snug).gap(space.tight).flex_none().items_center().rounded(radius.tag).bg(k.fill)
        .text_size(type.micro).font_medium().text_color(k.text).whitespace_nowrap()
        .when(Boolean(icon), el => el.child(ui.icon(icon, { size: 11, color: k.text }))).child(text);
    },
    kbd(keys) {
      return h_flex().h(18).min_w(18).px(5).flex_none().items_center().justify_center().rounded(radius.tag)
        .border(1).border_color(c.line_strong).font_family(MONO).text_size(type.micro).text_color(c.muted).child(keys);
    },
    /** A space's mark: its first letter on a tinted square.
     * @param {string} letter @param {{ tone?: Tone, size?: number }} [o] */
    tile(letter, { tone: name = "neutral", size = 22 } = {}) {
      const k = tone(name);
      return h_flex().size(size).flex_none().items_center().justify_center().rounded(size > 24 ? 8 : 6)
        .bg(k.fill).text_color(k.text).text_size(Math.round(size / 2)).font_semibold().child(letter);
    },

    // ——— Rows ———
    /**
     * lead · title / detail · meta · trail. Two lines when `detail` is set and there's room;
     * narrower than 300 px it stays one line and the detail moves to the tooltip.
     * @param {string} id @param {{ title: string|El, lead?: any, detail?: string|El, meta?: string|El, trail?: any, selected?: boolean, quiet?: boolean, on_click?: Press, tall?: boolean }} o
     */
    row(id, { lead, title, detail, meta, trail, selected = false, quiet = false, on_click, tall = tier !== "narrow" }) {
      const two = tall && Boolean(detail);
      return h_flex().id(id).h(two ? height.row_tall : height.row).px(space.base).gap(10).flex_none().items_center().rounded(radius.row)
        .when(selected, el => el.bg(t.selected))
        .when(Boolean(on_click), el => press(el, on_click).hover(s => s.bg(selected ? t.selected : t.hover)))
        .when(Boolean(detail) && !two && typeof detail === "string", el => el.tooltip(String(detail)))
        .children(list(lead))
        .child(v_flex().flex_1().min_w(0)
          .child(typeof title === "string" ? /** @type {El} */ (div().truncate().text_color(quiet ? c.muted : c.ink).child(title)) : title)
          .when(two, el => el.child(typeof detail === "string"
            ? div().truncate().text_size(type.label).text_color(c.faint).child(detail) : detail)))
        .when(Boolean(meta), el => el.child(typeof meta === "string" ? ui.mono(meta, { color: c.faint }) : meta))
        .children(list(trail));
    },
    /** label left, value right. */
    pair(label, value) {
      return h_flex().h(24).gap(space.roomy).items_center().child(div().flex_1().min_w(0).truncate().text_color(c.muted).child(label))
        .child(typeof value === "string" ? ui.mono(value, { color: c.ink }) : value);
    },

    // ——— Controls ———
    /** One primary per panel. kind: primary | secondary | ghost | danger
     * @param {string} id @param {string} label @param {Press} on_click @param {{ kind?: "primary"|"secondary"|"ghost"|"danger", icon?: string, disabled?: boolean, grow?: boolean }} [o] */
    button(id, label, on_click, { kind = "secondary", icon, disabled = false, grow = false } = {}) {
      const k = kind === "primary" ? { bg: t.solid, text: t.solid_foreground } : kind === "danger" ? { bg: tone("blocked").fill, text: tone("blocked").text }
        : kind === "ghost" ? { bg: "#00000000", text: c.muted } : { bg: c.tones.neutral.fill, text: c.ink };
      return h_flex().id(id).h(height.control).px(10).gap(space.snug).items_center().justify_center().rounded(radius.control)
        .bg(k.bg).text_color(k.text).text_size(12).font_medium().whitespace_nowrap().role("button")
        .when(grow, el => el.flex_1()).when(!grow, el => el.flex_none())
        .when(kind === "secondary", el => el.border(1).border_color(c.line))
        .when(disabled, el => el.opacity(0.45))
        .when(!disabled, el => press(el, on_click)
          .hover(s => kind === "primary" ? s.opacity(0.88) : s.bg(kind === "danger" ? tone("blocked").line : c.track)))
        .when(Boolean(icon), el => el.child(ui.icon(icon, { size: 13, color: k.text }))).child(label);
    },
    icon_button(id, icon, label, on_click, { active = false } = {}) {
      return press(h_flex().id(id).size(height.control).flex_none().items_center().justify_center().rounded(radius.control).role("button")
        .accessibility_label(label).tooltip(label).when(active, el => el.bg(t.selected)), on_click)
        .hover(s => s.bg(t.hover)).child(ui.icon(icon, { color: active ? c.ink : c.muted }));
    },
    /** options: [[value, label, count?], …] */
    segmented(id, options, value, on_select) {
      return h_flex().id(id).flex_none().h(28).p(space.hair).gap(space.hair).rounded(8).bg(c.tones.neutral.fill)
        .children(options.map(([v, label, count]) => {
          const on = v === value;
          return press(h_flex().id(`${id}-${v}`).flex_1().h_full().px(space.base).gap(5).items_center().justify_center().rounded(radius.control)
            .text_size(type.label).font_medium().whitespace_nowrap().text_color(on ? c.ink : c.muted).role("button").aria_selected(on)
            .when(on, el => el.bg(c.dark ? c.track : c.ground).shadow_xs()), (_e, cx) => on_select(v, cx))
            .hover(s => s.text_color(c.ink)).child(label)
            .when(count !== undefined, el => el.child(ui.mono(String(count), { size: type.micro, color: on ? c.muted : c.faint })));
        }));
    },
    toggle(id, on, on_click, label) {
      return press(h_flex().id(id).w(32).h(18).p(space.hair).flex_none().items_center().rounded_full()
        .role("switch").checked(on).accessibility_label(label).bg(on ? t.accent : c.track).when(on, el => el.justify_end()), on_click)
        .child(div().size(14).rounded_full().bg(on ? t.accent_foreground : c.dark ? c.muted : "#ffffff"));
    },
    /** state: an InputState made in init(); keep `focused` from its focus and blur events.
     * @param {string} id @param {import("gpui-base").InputState} state @param {{ icon?: string, focused?: boolean, trail?: any }} [o] */
    field(id, state, { icon, focused = false, trail } = {}) {
      return h_flex().id(id).h(32).flex_1().min_w(0).px(10).gap(space.base).items_center().rounded(8).border(1)
        .border_color(focused ? t.accent : c.line_strong).bg(c.card).cursor_text()
        .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(() => state.focus())
        .when(Boolean(icon), el => el.child(ui.icon(icon, { size: 14 })))
        .child(Input.new(state).flex_1().h_full().text_size(12.5).text_color(c.ink)).children(list(trail));
    },

    // ——— Figures ———
    /** @param {string} label @param {string|number} value @param {{ note?: string, tone?: Tone }} [o] */
    stat(label, value, { note, tone: name } = {}) {
      return v_flex().flex_1().min_w(0).gap(space.hair)
        .child(div().text_size(type.label).text_color(c.muted).truncate().child(label))
        .child(h_flex().items_baseline().gap(space.snug)
          .child(div().font_family(MONO).text_size(type.figure).line_height(1.25).font_medium().text_color(c.ink).child(String(value)))
          .when(Boolean(note), el => el.child(div().min_w(0).truncate().text_size(type.label).text_color(name ? tone(name).text : c.faint).child(note))));
    },
    /** 0–1. Say the number beside it: the bar alone isn't enough.
     * @param {number} value @param {{ tone?: Tone, h?: number }} [o] */
    meter(value, { tone: name = "accent", h = 6 } = {}) {
      const share = Math.max(0, Math.min(1, value));
      return div().w_full().h(h).flex_none().rounded_full().overflow_hidden().bg(c.track)
        .child(div().h_full().w(`${share * 100}%`).rounded_full().bg(tone(name).mark));
    },
    /** Parts of a whole: [{ value, tone, label }]. Zero parts disappear.
     * @param {{ value: number, tone: Tone, label?: string }[]} parts @param {{ h?: number, legend?: boolean }} [o] */
    split_bar(parts, { h = 6, legend = false } = {}) {
      const shown = parts.filter(p => p.value > 0);
      const bar = h_flex().w_full().h(h).flex_none().gap(space.hair).rounded_full().overflow_hidden()
        .when(!shown.length, el => el.bg(c.track))
        .children(shown.map(p => div().h_full().flex_grow(p.value).flex_basis(0).min_w(3).rounded(1).bg(tone(p.tone).mark)));
      if (!legend) return bar;
      return v_flex().gap(space.base).child(bar).child(h_flex().flex_wrap().gap_x(space.roomy).gap_y(space.tight)
        .children(shown.map(p => h_flex().gap(5).items_center().child(div().size(7).rounded(2).bg(tone(p.tone).mark))
          .child(div().text_size(type.label).text_color(c.muted).child(p.label)).child(ui.mono(String(p.value), { color: c.ink })))));
    },
    /** Columns from the baseline: [{ value, label, tip? }]. The last one is now.
     * @param {string} id @param {{ value: number, label: string, tip?: string }[]} points @param {{ h?: number, tone?: Tone }} [o] */
    columns(id, points, { h = 48, tone: name = "accent" } = {}) {
      const top = Math.max(1, ...points.map(p => p.value));
      return h_flex().id(id).w_full().h(h).flex_none().items_end().gap(space.hair)
        .children(points.map((p, i) => h_flex().id(`${id}-${i}`).flex_1().h_full().items_end().tooltip(p.tip ?? `${p.label}: ${p.value}`)
          .child(div().w_full().rounded_t(2).h(p.value ? Math.max(3, Math.round(p.value / top * h)) : 2)
            .bg(!p.value ? c.track : i === points.length - 1 ? tone(name).mark : tone(name).line))));
    },

    // ——— Messages ———
    /** @param {string} icon @param {string} title @param {string} [body] @param {El} [action] */
    empty(icon, title, body, action) {
      return v_flex().flex_1().min_h(140).items_center().justify_center().gap(space.snug).p(space.gap)
        .child(ui.icon(icon, { size: 20 })).child(div().mt(space.tight).font_medium().child(title))
        .when(Boolean(body), el => el.child(div().max_w(260).text_center().text_size(12).text_color(c.muted).child(body)))
        .when(Boolean(action), el => el.child(div().mt(space.base).child(action)));
    },
    /** @param {Tone} name @param {string} text @param {El} [action] */
    notice(name, text, action) {
      const k = tone(name);
      return h_flex().flex_none().min_h(34).px(space.roomy).py(space.snug).gap(space.base).items_center().rounded(8).bg(k.fill)
        .child(div().size(7).flex_none().rounded_full().bg(k.mark))
        .child(div().flex_1().min_w(0).text_size(12).text_color(k.text).child(text)).when(Boolean(action), el => el.child(action));
    },
    skeleton(rows = 4) {
      return v_flex().gap(space.tight).children(Array.from({ length: rows }, (_, i) => h_flex().h(height.row).px(space.base).gap(10).items_center()
        .child(div().size(14).rounded(4).bg(c.track)).child(div().h(8).rounded(4).bg(c.track).w(`${[62, 44, 70, 52][i % 4]}%`))));
    },
    /** @param {("-"|{ label: string, icon?: string, keys?: string, danger?: boolean, on_click?: Press })[]} items */
    menu(items) {
      return v_flex().p(space.tight).gap(1).children(items.map((it, i) => it === "-" ? div().h(1).my(space.tight).bg(c.line)
        : press(h_flex().id(`menu-${i}`).h(28).px(space.base).gap(space.base).items_center().rounded(radius.control)
          .text_color(it.danger ? tone("blocked").text : c.ink).role("menu_item"), it.on_click ?? (() => {}))
          .hover(s => s.bg(t.hover))
          .when(Boolean(it.icon), el => el.child(ui.icon(it.icon, { size: 14, color: it.danger ? tone("blocked").text : c.muted })))
          .child(div().flex_1().min_w(0).truncate().child(it.label)).when(Boolean(it.keys), el => el.child(ui.mono(it.keys, { color: c.faint })))));
    },
  };
  return ui;
}
