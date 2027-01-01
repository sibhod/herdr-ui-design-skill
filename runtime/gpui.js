// GPUI Kit's script elements, drawn as HTML. It implements the part of
// `gpui-kit.d.ts` that Herdr's own panels use, with the same method names and
// the same rules (numbers are px, a string is an element, line height 1.618).
// A method that isn't in the real API isn't here either: a typo throws.

import { METHODS, TEXT_VIEW_METHODS } from "./api.js";
import { markdown } from "./markdown.js";
export * from "./api.js"; // names not drawn here; the ones below win

const SCALE = [["0", 0], ["0p5", 2], ["1", 4], ["1p5", 6], ["2", 8], ["2p5", 10], ["3", 12], ["3p5", 14], ["4", 16], ["5", 20], ["6", 24], ["7", 28], ["8", 32], ["9", 36], ["10", 40], ["11", 44], ["12", 48], ["16", 64], ["20", 80], ["24", 96], ["32", 128], ["40", 160], ["48", 192], ["56", 224], ["64", 256], ["72", 288], ["80", 320], ["96", 384], ["112", 448], ["128", 512], ["px", 1], ["full", "100%"], ["1_2", "50%"], ["1_3", "33.333%"], ["2_3", "66.667%"], ["1_4", "25%"], ["2_4", "50%"], ["3_4", "75%"], ["1_5", "20%"], ["2_5", "40%"], ["3_5", "60%"], ["4_5", "80%"], ["1_6", "16.667%"], ["5_6", "83.333%"], ["1_12", "8.333%"]];
const RADII = { none: 0, xs: 2, sm: 4, md: 6, lg: 8, xl: 12, "2xl": 16, "3xl": 24, full: 9999 };
const BOX = {
  p: ["padding"], px: ["paddingLeft", "paddingRight"], py: ["paddingTop", "paddingBottom"], pt: ["paddingTop"], pr: ["paddingRight"], pb: ["paddingBottom"], pl: ["paddingLeft"],
  m: ["margin"], mx: ["marginLeft", "marginRight"], my: ["marginTop", "marginBottom"], mt: ["marginTop"], mr: ["marginRight"], mb: ["marginBottom"], ml: ["marginLeft"],
  gap: ["rowGap", "columnGap"], gap_x: ["columnGap"], gap_y: ["rowGap"],
  w: ["width"], h: ["height"], size: ["width", "height"], min_w: ["minWidth"], min_h: ["minHeight"], min_size: ["minWidth", "minHeight"], max_w: ["maxWidth"], max_h: ["maxHeight"], max_size: ["maxWidth", "maxHeight"],
  top: ["top"], right: ["right"], bottom: ["bottom"], left: ["left"], inset: ["top", "right", "bottom", "left"],
};
const EDGES = { border: ["Top", "Right", "Bottom", "Left"], border_t: ["Top"], border_r: ["Right"], border_b: ["Bottom"], border_l: ["Left"], border_x: ["Left", "Right"], border_y: ["Top", "Bottom"] };
const CORNERS = { rounded: ["TopLeft", "TopRight", "BottomRight", "BottomLeft"], rounded_t: ["TopLeft", "TopRight"], rounded_b: ["BottomLeft", "BottomRight"], rounded_l: ["TopLeft", "BottomLeft"], rounded_r: ["TopRight", "BottomRight"], rounded_tl: ["TopLeft"], rounded_tr: ["TopRight"], rounded_bl: ["BottomLeft"], rounded_br: ["BottomRight"] };
const FLAGS = {
  absolute: { position: "absolute" }, relative: { position: "relative" }, block: { display: "block" }, hidden: { display: "none" }, grid: { display: "grid" },
  flex: { display: "flex" }, flex_col: { display: "flex", flexDirection: "column" }, flex_row: { display: "flex", flexDirection: "row" },
  h_flex: { display: "flex", flexDirection: "row", alignItems: "center" }, v_flex: { display: "flex", flexDirection: "column" },
  flex_1: { flex: "1 1 0%" }, flex_auto: { flex: "1 1 auto" }, flex_initial: { flex: "0 1 auto" }, flex_none: { flex: "0 0 auto" },
  flex_wrap: { flexWrap: "wrap" }, flex_nowrap: { flexWrap: "nowrap" },
  items_start: { alignItems: "flex-start" }, items_center: { alignItems: "center" }, items_end: { alignItems: "flex-end" }, items_baseline: { alignItems: "baseline" }, items_stretch: { alignItems: "stretch" },
  self_start: { alignSelf: "flex-start" }, self_center: { alignSelf: "center" }, self_end: { alignSelf: "flex-end" }, self_stretch: { alignSelf: "stretch" },
  justify_start: { justifyContent: "flex-start" }, justify_center: { justifyContent: "center" }, justify_end: { justifyContent: "flex-end" }, justify_between: { justifyContent: "space-between" }, justify_around: { justifyContent: "space-around" }, justify_evenly: { justifyContent: "space-evenly" },
  overflow_hidden: { overflow: "hidden" }, overflow_x_hidden: { overflowX: "hidden" }, overflow_y_hidden: { overflowY: "hidden" },
  overflow_scroll: { overflow: "auto", scrollbarWidth: "none" }, overflow_x_scroll: { overflowX: "auto", overflowY: "hidden", scrollbarWidth: "none" }, overflow_y_scroll: { overflowY: "auto", overflowX: "hidden", scrollbarWidth: "none" },
  overflow_scrollbar: { overflow: "auto", scrollbarWidth: "thin" }, overflow_x_scrollbar: { overflowX: "auto", overflowY: "hidden", scrollbarWidth: "thin" }, overflow_y_scrollbar: { overflowY: "auto", overflowX: "hidden", scrollbarWidth: "thin" },
  truncate: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, text_ellipsis: { textOverflow: "ellipsis" },
  whitespace_nowrap: { whiteSpace: "nowrap" }, whitespace_normal: { whiteSpace: "normal" },
  text_left: { textAlign: "left" }, text_center: { textAlign: "center" }, text_right: { textAlign: "right" },
  text_xs: { fontSize: "12px" }, text_sm: { fontSize: "14px" }, text_base: { fontSize: "16px" }, text_lg: { fontSize: "18px" }, text_xl: { fontSize: "20px" }, text_2xl: { fontSize: "24px" }, text_3xl: { fontSize: "30px" },
  font_light: { fontWeight: 300 }, font_normal: { fontWeight: 400 }, font_medium: { fontWeight: 500 }, font_semibold: { fontWeight: 600 }, font_bold: { fontWeight: 700 }, font_extrabold: { fontWeight: 800 },
  italic: { fontStyle: "italic" }, not_italic: { fontStyle: "normal" }, underline: { textDecoration: "underline" }, line_through: { textDecoration: "line-through" },
  border_dashed: { borderStyle: "dashed" }, visible: { visibility: "visible" }, invisible: { visibility: "hidden" }, aspect_square: { aspectRatio: "1" },
  shadow_none: { boxShadow: "none" }, shadow_xs: { boxShadow: "0 1px 2px #0000000d" }, shadow_sm: { boxShadow: "0 1px 3px #0000001a, 0 1px 2px -1px #0000001a" }, shadow_md: { boxShadow: "0 4px 6px -1px #0000001a, 0 2px 4px -2px #0000001a" }, shadow_lg: { boxShadow: "0 10px 15px -3px #0000001a, 0 4px 6px -4px #0000001a" }, shadow_xl: { boxShadow: "0 20px 25px -5px #0000001a, 0 8px 10px -6px #0000001a" },
};
for (const c of ["pointer", "default", "text", "grab", "grabbing", "move", "not_allowed", "col_resize", "row_resize", "ew_resize", "ns_resize"]) FLAGS[`cursor_${c}`] = { cursor: c.replace("_", "-") };

const len = v => typeof v === "number" ? `${v}px` : v;
const paint = v => typeof v === "object" && v?.css ? v.css : v;

export class Element {
  constructor(kind = "div") {
    this.kind = kind; this.css = {}; this.states = {}; this.kids = []; this.on = {}; this.attrs = {};
  }
  set(css) { Object.assign(this.css, css); return this; }
  event(name, fn) { (this.on[name] ??= []).push(fn); return this; }
  id(v) { this.key = String(v); return this; }
  child(c) { if (c === null || c === undefined) throw new TypeError("child() needs an element or text; use .when() for optional children"); this.kids.push(c); return this; }
  children(list) { for (const c of list) this.child(c); return this; }
  when(cond, fn) { return cond ? fn(this) ?? this : this; }
  map(fn) { return fn(this); }
  bg(v) { return this.set({ background: paint(v) }); }
  text_color(v) { return this.set({ color: v }); }
  text_bg(v) { return this.set({ backgroundColor: v }); }
  text_size(v) { return this.set({ fontSize: len(v) }); }
  line_height(v) { return this.set({ lineHeight: String(v) }); }
  font_family(v) { return this.set({ fontFamily: `"${v}", ui-monospace, monospace` }); }
  font_weight(v) { return this.set({ fontWeight: v }); }
  opacity(v) { return this.set({ opacity: v }); }
  border_color(v) { return this.set({ borderColor: v }); }
  flex_grow(v = 1) { return this.set({ flexGrow: v }); }
  flex_shrink(v = 1) { return this.set({ flexShrink: v }); }
  flex_basis(v) { return this.set({ flexBasis: len(v) }); }
  hover(fn) { return this.state("hover", fn); }
  active(fn) { return this.state("active", fn); }
  focus(fn) { return this.state("focus", fn); }
  state(name, fn) { const s = new Element(); fn(s); this.states[name] = { ...this.states[name], ...s.css }; return this; }
  on_click(fn) { return this.event("click", fn); }
  on_mouse_down(b, fn) { return this.event(`mousedown:${b}`, fn); }
  on_mouse_up(b, fn) { return this.event(`mouseup:${b}`, fn); }
  on_window_mouse_up(b, fn) { return this.event(`winup:${b}`, fn); }
  on_window_mouse_move(fn) { return this.event("winmove", fn); }
  on_mouse_down_out() { return this; }
  on_mouse_move(fn) { return this.event("mousemove", fn); }
  on_hover(fn) { return this.event("hover", fn); }
  on_key_down(fn) { return this.event("keydown", fn); }
  on_scroll_wheel(fn) { return this.event("wheel", fn); }
  on_size_change(fn) { return this.event("size", fn); }
  on_drop() { return this; } on_action() { return this; } on_pinch() { return this; } drag_paths() { return this; } key_context() { return this; }
  on_change(fn) { return this.event("change", fn); }
  checked(v) { this.attrs["aria-checked"] = String(Boolean(v)); return this; }
  selected(v) { this.attrs["aria-selected"] = String(Boolean(v)); return this; }
  aria_selected(v) { return this.selected(v); }
  disabled(v) { if (v) this.attrs["aria-disabled"] = "true"; return this; }
  role(v) { this.attrs.role = v.replace(/_/g, ""); return this; }
  accessibility_label(v) { this.attrs["aria-label"] = v; return this; }
  tooltip(v) { this.tip = v; return this; }
  track_focus(h) { this.handle = h; return this; }
  track_scroll(h) { this.scroller = h; return this; }
  tab_index(v) { this.attrs.tabindex = v; return this; } tab_stop() { return this; }
  spin(ms) { this.motion = { spin: ms }; return this; }
  loop(prop, policy) { this.motion = { loop: [prop, policy] }; return this; }
  frames(list, ms) { this.motion = { frames: [list, ms] }; this.kids = [list[0]]; return this; }
  transition(prop, policy) {
    const list = Array.isArray(prop) ? prop : [prop];
    return this.set({ transition: list.map(p => `${p} ${policy?.duration ?? 150}ms ${policy?.easing ?? "ease-in-out"}`).join(", ") });
  }
  mode() { return this; } tab_stop() { return this; }
  viewport_from_layout() { return this; } selectable() { this.css.userSelect = "text"; return this; } raw_html() { return this; }
}
const P = Element.prototype;
for (const [name, css] of Object.entries(FLAGS)) P[name] = function () { return this.set(css); };
P.flex_wrap = function () { return this.set({ flexWrap: "wrap" }); };
for (const [name, props] of Object.entries(BOX)) {
  P[name] = function (v) { for (const k of props) this.css[k] = len(v); return this; };
  for (const [suffix, v] of SCALE) P[`${name}_${suffix}`] = function () { return this[name](v); };
}
for (const n of ["w", "h", "size", "m", "mx", "my", "mt", "mr", "mb", "ml"]) P[`${n}_auto`] = function () { return this[n]("auto"); };
for (const [name, sides] of Object.entries(EDGES)) {
  P[name] = function (v) { for (const s of sides) this.css[`border${s}Width`] = len(v); this.css.borderStyle ??= "solid"; return this; };
  for (const n of [0, 1, 2, 3, 4, 5, 6, 7, 8]) P[`${name}_${n}`] = function () { return this[name](n); };
}
for (const [name, corners] of Object.entries(CORNERS)) {
  P[name] = function (v) { for (const c of corners) this.css[`border${c}Radius`] = len(v); return this; };
  for (const [suffix, v] of Object.entries(RADII)) P[`${name}_${suffix}`] = function () { return this[name](v); };
}

// Real methods the preview doesn't draw: say so once and carry on.
const told = new Set();
const warn = name => { if (!told.has(name)) { told.add(name); console.warn(`${name}() isn't drawn in the preview; check it in Herdr.`); } };
const fallbacks = (proto, names) => { for (const name of names) if (!(name in proto)) proto[name] = function () { warn(`.${name}`); return this; }; };
fallbacks(P, METHODS);

export const div = () => new Element();
export const h_flex = () => new Element().h_flex();
export const v_flex = () => new Element().v_flex();
export const svg = path => { const e = new Element("svg"); e.path = path; return e.set({ width: "16px", height: "16px" }); };
export const image = path => { const e = new Element("image"); e.path = path; return e; };
const box = role => ({ new: id => { const e = new Element().id(id ?? role); if (role) e.role(role); return e; } });
export const Button = { new: id => box("button").new(id).set({ display: "flex", alignItems: "center", justifyContent: "center" }) };
export const Checkbox = box("checkbox"), Switch = box("switch"), Link = box("link"), Tab = box("tab"), Tabs = box("tablist"), Radio = box("radio"), Toggle = box("button");
export const linear_gradient = (angle, a, b) => ({ css: `linear-gradient(${angle}deg, ${stop(a)}, ${stop(b)})` });
const stop = s => typeof s === "string" ? s : `${s.color} ${s.percentage * 100}%`;
export const linear_color_stop = (color, percentage) => ({ color, percentage });

export class ScrollHandle {
  static new() { return new ScrollHandle(); }
  scroll_to_item(i) { this.wanted = i; }
  offset() { return { x: this.node?.scrollLeft ?? 0, y: this.node?.scrollTop ?? 0 }; }
  content_size() { return { width: this.node?.scrollWidth ?? 0, height: this.node?.scrollHeight ?? 0 }; }
  viewport_size() { return { width: this.node?.clientWidth ?? 0, height: this.node?.clientHeight ?? 0 }; }
  release() { return true; }
}
export const VirtualListScrollHandle = { new: () => Object.assign(new ScrollHandle(), { scroll_to_bottom() {} }) };
// Lists draw every row here (up to 600): same look, no windowing.
const listOf = (id, count, render, height) => {
  const range = { start: 0, end: Math.min(count, 600) };
  const rows = render(range);
  return v_flex().id(id).overflow_y_scroll().children(height ? rows.map((r, i) => div().flex_none().h(typeof height === "function" ? height(i) : height).child(r)) : rows);
};
export const v_virtual_list = (id, count, height, _key, render) => listOf(id, count, render, height);
export const uniform_list = (id, count, render) => listOf(id, count, render);
export const list = (id, count, render) => v_flex().id(id).overflow_y_scroll().children(Array.from({ length: Math.min(count, 600) }, (_, i) => render(i)));
export const Scrollbar = { vertical: () => new Element().hidden(), horizontal: () => new Element().hidden() };
const at = (...v) => v.map(parseFloat).join(" ");
class Path {
  constructor(stroke) { this.stroke = stroke; this.d = ""; }
  move_to(x, y) { this.percent ||= /%/.test(`${x}${y}`); this.d += `M${at(x, y)}`; return this; }
  line_to(x, y) { this.percent ||= /%/.test(`${x}${y}`); this.d += `L${at(x, y)}`; return this; }
  curve_to(x, y, cx, cy) { this.d += `Q${at(cx, cy, x, y)}`; return this; }
  cubic_bezier_to(x, y, ax, ay, bx, by) { this.d += `C${at(ax, ay, bx, by, x, y)}`; return this; }
  arc_to(rx, ry, turn, large, sweep, x, y) { this.d += `A${at(rx, ry, turn, +large, +sweep, x, y)}`; return this; }
  add_polygon(points, closed = true) { points.forEach(([x, y], i) => i ? this.line_to(x, y) : this.move_to(x, y)); return closed ? this.close() : this; }
  dash_array(values) { this.dash = values.join(" "); return this; }
  close() { this.d += "Z"; return this; }
  build() { return this; }
}
export const PathBuilder = { fill: () => new Path(), stroke: width => new Path(width) };
export const Background = { solid: c => ({ css: c }), linear_gradient: (angle, a, b) => linear_gradient(angle, a, b) };
if (typeof window !== "undefined") window.paint_path ??= (path, background) => { const e = new Element("path"); e.shape = path; e.fill = paint(background); return e; };
export const Editor = { new: state => div().set({ whiteSpace: "pre", overflow: "auto", padding: "8px 12px" }).font_family("JetBrains Mono").text_size(12).child(state.text || " ") };

export class InputState {
  static new(options = {}) { const s = new this(); s.options = options; s.text = options.value ?? ""; s.handlers = {}; return s; }
  value() { return this.text; }
  set_value(v) { this.text = v; if (this.node) this.node.value = v; }
  on(event, fn) { (this.handlers[event] ??= []).push(fn); return true; }
  emit(event, cx) { for (const fn of this.handlers[event] ?? []) fn({}, cx); }
  focus() { this.node?.focus(); } blur() { this.node?.blur(); } release() { return true; }
  set_step() {} set_min() {} set_max() {} set_masked(v) { this.masked = v; } set_loading() {} set_selected_range() {}
}
export class TextareaState extends InputState {}
export class EditorState extends InputState { set_soft_wrap() {} set_tab_size() {} set_syntax() {} }
export const Input = { new: state => { const e = new Element("input"); e.editing = state; return e.set({ width: "100%", height: "100%", minWidth: "0px" }); } };
export const Textarea = { new: state => { const e = new Element("textarea"); e.editing = state; return e.set({ width: "100%", height: "100%" }); } };

// TextView has methods of its own. They live here so that calling one on a div throws, as in Herdr.
class TextViewElement extends Element {
  on_link_click(fn) { this.follow = fn; return this; }
  selectable(v = true) { return this.set({ userSelect: v ? "text" : "none" }); }
  scrollable(v = true) { return v ? this.h_full().overflow_y_scrollbar() : this; }
}
fallbacks(TextViewElement.prototype, TEXT_VIEW_METHODS);
const openable = url => { try { return /^https?:$/.test(new URL(url).protocol); } catch { return false; } };
const textView = id => new TextViewElement().id(id).selectable();
export const TextView = {
  markdown(id, text) {
    const view = textView(id);
    return view.children(markdown(text, div, (url, cx) => view.follow ? view.follow(url, cx) : openable(url) && cx.open_url(url)));
  },
  // The parsed document is inert: nothing in it loads or runs, and only its text is kept.
  html(id, html) { warn("TextView.html"); return textView(id).set({ whiteSpace: "pre-wrap" }).child(new DOMParser().parseFromString(html, "text/html").body.textContent); },
};

export class View { init() {} render() { return div(); } }

// ——— Mounting: a small keyed patch, so scroll, focus, hover and transitions survive a redraw.
const DOM_EVENTS = { click: "click", keydown: "keydown", wheel: "wheel", mousemove: "mousemove" };
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let sheet, seen = new Map();
function stateClass(states) {
  const names = Object.keys(states);
  if (!names.length) return "";
  const id = JSON.stringify(states);
  if (!seen.has(id)) {
    sheet ??= document.head.appendChild(document.createElement("style")).sheet;
    const cls = `gk${seen.size}`;
    const probe = document.createElement("i").style;
    for (const n of names) {
      probe.cssText = ""; Object.assign(probe, states[n]);
      const body = [...probe].map(k => `${k}:${probe.getPropertyValue(k)}!important`).join(";");
      sheet.insertRule(`.${cls}:${n}{${body}}`, sheet.cssRules.length);
    }
    seen.set(id, cls);
  }
  return seen.get(id);
}

/** host: { theme, zoom, assets(path) → svg text | url, enter(fn) } */
export function mount(root, ViewClass, host, props) {
  const timers = new Set(), views = new WeakMap();
  let dead = false, queued = false, view;
  const guard = fn => { if (dead) return; try { return host.enter(fn); } catch (e) { fail(e); } };
  const fail = e => { console.error(e); host.on_error?.(e); };
  const cx = {
    notify() { if (!queued && !dead) { queued = true; queueMicrotask(() => { queued = false; draw(); }); } },
    stop_propagation() { cx.event?.stopPropagation(); }, propagate() {},
    focus_handle() { return { focus() { this.node?.focus({ preventScroll: true }); }, is_focused() { return !!this.node && document.activeElement === this.node; }, blur() { this.node?.blur(); } }; },
    spawn(fn) { const task = { done: false, is_done: () => task.done, cancel() {}, detach() {} }; Promise.resolve().then(() => guard(() => fn(cx))).catch(fail).finally(() => { task.done = true; }); return task; },
    sleep(ms) { return new Promise(r => setTimeout(r, ms)); },
    timer: {
      every(ms, fn) { const t = setInterval(() => guard(() => fn(cx)), ms); timers.add(t); return { cancel: () => clearInterval(t) }; },
      after(ms, fn) { const t = setTimeout(() => guard(() => fn(cx)), ms); timers.add(t); return { cancel: () => clearTimeout(t) }; },
    },
    write_to_clipboard(t) { navigator.clipboard?.writeText(t).catch(() => {}); }, open_url(u) { host.log?.("open_url", { url: u }); }, bind_keys() { return 0; }, set_menus() {},
  };

  function fire(node, name, payload, event) {
    const list = node.$el?.on[name];
    if (!list) return;
    cx.event = event;
    for (const fn of list) guard(() => fn(payload, cx));
    cx.event = null;
  }
  const mods = e => ({ control: e.ctrlKey, alt: e.altKey, shift: e.shiftKey, platform: e.metaKey, secondary: e.metaKey || e.ctrlKey });
  const button = e => ["left", "middle", "right", "back", "forward"][e.button];
  const pointer = (node, e) => { const r = node.getBoundingClientRect(); return { position: { x: e.clientX, y: e.clientY }, local_position: { x: e.clientX - r.x, y: e.clientY - r.y }, button: button(e), pressed_button: e.buttons & 1 ? "left" : undefined, modifiers: mods(e), click_count: e.detail || 1 }; };
  const sizes = new ResizeObserver(entries => { for (const { target } of entries) if (target.$el?.on.size) fire(target, "size", { width: target.offsetWidth, height: target.offsetHeight }); });

  function wire(node) {
    for (const [name, dom] of Object.entries(DOM_EVENTS)) node.addEventListener(dom, e => fire(node, name, name === "keydown" ? { key: e.key.toLowerCase(), keystroke: e.key.toLowerCase(), modifiers: mods(e) } : name === "wheel" ? { delta: { x: -e.deltaX, y: -e.deltaY }, modifiers: mods(e) } : pointer(node, e), e), name === "wheel" ? { passive: true } : undefined);
    node.addEventListener("mousedown", e => fire(node, `mousedown:${button(e)}`, pointer(node, e), e));
    node.addEventListener("mouseup", e => fire(node, `mouseup:${button(e)}`, pointer(node, e), e));
    node.addEventListener("mouseenter", e => fire(node, "hover", true, e));
    node.addEventListener("mouseleave", e => fire(node, "hover", false, e));
    node.addEventListener("keyup", e => { if ((e.key === "Enter" || e.key === " ") && e.target === node && node.$el?.on.click) fire(node, "click", { keyboard: true, modifiers: mods(e) }, e); });
  }
  const winmove = e => root.querySelectorAll("[data-win]").forEach(n => fire(n, "winmove", pointer(n, e), e));
  const winup = e => root.querySelectorAll("[data-win]").forEach(n => fire(n, `winup:${button(e)}`, pointer(n, e), e));
  addEventListener("mousemove", winmove); addEventListener("mouseup", winup);

  const kindOf = c => c instanceof Element ? c.kind : "text";
  function make(c) {
    if (!(c instanceof Element)) return document.createTextNode(String(c));
    const node = document.createElement({ image: "img", input: "input", textarea: "textarea" }[c.kind] ?? (c.kind === "svg" ? "span" : "div"));
    if (c.editing) {
      node.addEventListener("input", () => { node.$el.editing.text = node.value; guard(() => node.$el.editing.emit("change", cx)); });
      node.addEventListener("focus", () => guard(() => node.$el.editing.emit("focus", cx)));
      node.addEventListener("blur", () => guard(() => node.$el.editing.emit("blur", cx)));
      node.addEventListener("keydown", e => { if (e.key === "Enter" && c.kind === "input") guard(() => node.$el.editing.emit("submit", cx)); });
    } else wire(node);
    return node;
  }
  function apply(node, c) {
    if (!(c instanceof Element)) { if (node.data !== String(c)) node.data = String(c); return; }
    const old = node.$el; node.$el = c;
    const css = { boxSizing: "border-box", position: "relative", ...c.css };
    if (c.css.borderStyle) { css.borderTopWidth ??= "0px"; css.borderRightWidth ??= "0px"; css.borderBottomWidth ??= "0px"; css.borderLeftWidth ??= "0px"; const col = css.borderColor ?? "transparent"; delete css.borderColor; css.borderColor = col; }
    if (c.editing) Object.assign(css, { border: "0", outline: "0", padding: "0", background: "transparent", font: "inherit", ...(c.css.fontSize ? { fontSize: c.css.fontSize } : {}), color: c.css.color ?? "inherit", resize: "none" });
    const key = JSON.stringify(css);
    if (node.$css !== key) { node.style.cssText = ""; for (const k in css) node.style[k] = css[k]; node.$css = key; }
    const cls = stateClass(c.states);
    if (node.className !== cls) node.className = cls;
    const interactive = c.on.click && !c.attrs.role;
    const attrs = { ...(interactive ? { role: "button" } : {}), ...(c.on.click && c.attrs.tabindex === undefined ? { tabindex: 0 } : {}), ...(c.handle && !c.on.click ? { tabindex: -1 } : {}), ...(c.tip ? { "data-tip": c.tip, ...(c.attrs["aria-label"] ? {} : c.kids.some(k => typeof k === "string") ? {} : { "aria-label": c.tip }) } : {}), ...(c.on.winmove || Object.keys(c.on).some(k => k.startsWith("winup")) ? { "data-win": "" } : {}), ...c.attrs };
    for (const k of node.getAttributeNames()) if (!["style", "class", "src", "placeholder", "type"].includes(k) && !(k in attrs)) node.removeAttribute(k);
    for (const k in attrs) if (node.getAttribute(k) !== String(attrs[k])) node.setAttribute(k, attrs[k]);
    if (c.handle) c.handle.node = node;
    if (c.scroller) { c.scroller.node = node; if (c.scroller.wanted !== undefined) { node.children[c.scroller.wanted]?.scrollIntoView({ block: "nearest" }); c.scroller.wanted = undefined; } }
    if (c.on.size && !old?.on.size) sizes.observe(node);
    if (c.editing) { c.editing.node = node; node.placeholder = c.editing.options.placeholder ?? ""; node.setAttribute("aria-label", c.editing.options.placeholder ?? "Text"); if (c.editing.masked) node.type = "password"; if (node.value !== c.editing.text) node.value = c.editing.text; return; }
    if (c.kind === "svg") {
      node.setAttribute("aria-hidden", "true"); node.style.display ||= "block"; node.style.flexShrink ||= 0; node.style.lineHeight = 0;
      if (old?.path !== c.path || old === undefined) { node.innerHTML = ""; Promise.resolve(host.assets(c.path)).then(text => { if (node.$el.path !== c.path || !text) return; node.innerHTML = text.replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, ""); const s = node.querySelector("svg"); if (s) { s.setAttribute("width", "100%"); s.setAttribute("height", "100%"); s.style.display = "block"; } }); }
    } else if (c.kind === "path") {
      // Percent coordinates become a stretched 0–100 box.
      node.innerHTML = `<svg width="100%" height="100%" ${c.shape.percent ? `viewBox="0 0 100 100" preserveAspectRatio="none"` : ""} style="display:block;overflow:visible"><path d="${c.shape.d}" ${c.shape.stroke ? `fill="none" vector-effect="non-scaling-stroke" stroke-dasharray="${c.shape.dash ?? ""}" stroke-width="${parseFloat(c.shape.stroke)}" stroke` : "fill"}="${/^#/.test(c.fill) ? c.fill : "none"}"/></svg>`;
      if (/gradient/.test(c.fill)) node.style.background = c.fill;
    } else if (c.kind === "image") {
      node.alt = ""; node.draggable = false; node.style.objectFit = "contain"; node.style.display = "block";
      if (old?.path !== c.path) Promise.resolve(host.assets(c.path, true)).then(url => { if (url) node.src = url; });
    } else {
      const flex = /flex|grid/.test(c.css.display ?? "");
      // Every string is its own element in GPUI; keep a lone one as bare text so it can truncate.
      const kids = c.kids.map(k => k instanceof Element || k instanceof Mounted || flex || c.kids.length === 1 ? k : div().child(String(k)));
      patch(node, kids);
    }
    motion(node, c, old);
  }
  function motion(node, c, old) {
    const id = JSON.stringify(c.motion);
    if (node.$motion === id && old) return;
    node.$motion = id; node.$anim?.cancel(); clearInterval(node.$frames);
    if (!c.motion || still()) return;
    if (c.motion.spin) node.$anim = node.animate([{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }], { duration: c.motion.spin, iterations: Infinity });
    if (c.motion.loop) { const [prop, p] = c.motion.loop, u = prop === "opacity" ? v => v : len; node.$anim = node.animate([{ [prop]: u(p.from) }, { [prop]: u(p.to) }], { duration: (p.period ?? 1000) / 2, iterations: Infinity, direction: "alternate", easing: p.easing ?? "ease-in-out" }); }
    if (c.motion.frames) { const [frames, ms] = c.motion.frames; let i = 0; node.$frames = setInterval(() => { if (!node.isConnected) return clearInterval(node.$frames); if (node.firstChild) node.firstChild.data = frames[++i % frames.length]; }, ms); timers.add(node.$frames); }
  }
  function patch(parent, kids) {
    const old = [...parent.childNodes], keyed = new Map(old.filter(n => n.$el?.key).map(n => [n.$el.key, n]));
    const used = new Set(), next = kids.map((c, i) => {
      if (c && typeof c.render === "function" && !(c instanceof Element)) c = c.render(cx);
      const key = c instanceof Element ? c.key : undefined;
      let n = key ? keyed.get(key) : old[i];
      if (n && (used.has(n) || (n.$el?.kind ?? "text") !== kindOf(c) || (!key && n.$el?.key))) n = null;
      n ??= make(c); used.add(n);
      return [n, c];
    });
    for (const n of old) if (!used.has(n)) n.remove();
    next.forEach(([n, c], i) => { if (parent.childNodes[i] !== n) parent.insertBefore(n, parent.childNodes[i] ?? null); apply(n, c); });
  }
  class Mounted {}

  function draw() {
    if (dead) return;
    const tree = guard(() => view.render(cx));
    if (!tree) return;
    const t = host.theme;
    // GPUI uses the nearest weight a font really has and never fakes a bold, so the browser mustn't either.
    for (const [name, color] of Object.entries({ thumb: t.input, link: t.accent, "on-link": t.accent_foreground, muted: t.muted, border: t.border, code: t.hover })) root.style.setProperty(`--gk-${name}`, color);
    Object.assign(root.style, { color: t.foreground, fontFamily: '"Herdr Geist", "Geist", ui-sans-serif, system-ui, sans-serif', fontSize: "13px", lineHeight: "1.618", scrollbarColor: `${t.input} transparent`, display: "flex", flexDirection: "column", overflow: "hidden", fontVariantNumeric: "normal", WebkitFontSmoothing: "antialiased", fontSynthesis: "none", userSelect: "none", textAlign: "left" });
    guard(() => patch(root, [tree]));
  }
  guard(() => { view = new ViewClass(props, cx); view.init?.(props, cx); });
  if (view) draw();
  return {
    redraw: () => cx.notify(), draw, cx,
    get view() { return view; },
    unmount() { guard(() => view?.close?.(cx)); dead = true; for (const t of timers) { clearInterval(t); clearTimeout(t); } sizes.disconnect(); removeEventListener("mousemove", winmove); removeEventListener("mouseup", winup); root.replaceChildren(); },
  };
}
