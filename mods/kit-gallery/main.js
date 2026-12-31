// Every kit component on one page. Open it in Herdr to see your own theme.
// props: { only: "status" | "rows" | "controls" | "figures" | "messages" } shows one group.
import { View, div } from "gpui-kit";
import { h_flex, v_flex, InputState } from "gpui-base";
import { props, theme } from "herdr";
import { kit, space } from "./kit.js";

export default class KitGallery extends View {
  init() {
    this.input = InputState.new({ placeholder: "Search spaces" });
    this.input.on("focus", (_e, cx) => { this.typing = true; cx.notify(); });
    this.input.on("blur", (_e, cx) => { this.typing = false; cx.notify(); });
    this.view = "all"; this.sound = true; this.compact = false; this.picked = 0;
  }

  status(ui) {
    const line = () => h_flex().flex_wrap().gap(space.base).items_center();
    return [
      ui.label("Agent status"), h_flex().flex_wrap().gap(space.wide).children(["blocked", "working", "done", "idle"].map(s => ui.status(s, { label: true }))),
      ui.label("Badges"), line().children([["Neutral", "neutral"], ["Accent", "accent"], ["Passed", "good"], ["Failed", "bad"], ["Running", "working"], ["Agent", "special"]].map(([l, tone]) => ui.badge(l, { tone })))
        .child(ui.badge("main", { icon: "git-branch" })),
      ui.label("Keys and marks"), line().child(ui.kbd("⌘")).child(ui.kbd("⇧")).child(ui.kbd("P")).child(div().w(space.base))
        .children([["H", "accent"], ["D", "good"], ["S", "special"]].map(([l, tone]) => ui.tile(l, { tone }))),
    ];
  }

  rows(ui) {
    const pick = i => (_e, cx) => { this.picked = i; cx.notify(); };
    return [v_flex().mx(-space.base).children([
      ui.section("g-spaces", "Spaces", { count: 3 }),
      ui.row("g1", { lead: ui.tile("H", { tone: "accent" }), title: "herdr-mods", detail: "feat/design-kit", meta: "3 tabs", trail: ui.status("blocked"), selected: this.picked === 0, on_click: pick(0) }),
      ui.row("g2", { lead: ui.tile("D", { tone: "good" }), title: "dotfiles", detail: "main", meta: "1 tab", trail: ui.status("done"), selected: this.picked === 1, on_click: pick(1) }),
      ui.row("g3", { lead: ui.tile("S", { tone: "special" }), title: "site", detail: "fix/nav-overflow", meta: "2 tabs", trail: ui.status("working"), selected: this.picked === 2, on_click: pick(2) }),
      ui.section("g-files", "Files", { tone: "working", open: true, on_toggle: () => {} }),
      ui.row("g4", { lead: ui.icon("folder"), title: "panels", tall: false, on_click: () => {} }),
      ui.row("g5", { lead: ui.icon("file-text"), title: "usage.js", tall: false, meta: "+24", on_click: () => {} }),
      ui.row("g6", { lead: ui.icon("file-text"), title: "old-theme.js", tall: false, quiet: true, on_click: () => {} }),
    ])];
  }

  controls(ui) {
    const noop = () => {};
    return [
      ui.label("Buttons"), h_flex().flex_wrap().gap(space.base).child(ui.button("b1", "Commit", noop, { kind: "primary" })).child(ui.button("b2", "New space", noop, { icon: "plus" }))
        .child(ui.button("b3", "Cancel", noop, { kind: "ghost" })).child(ui.button("b4", "Discard", noop, { kind: "danger" })).child(ui.button("b5", "Disabled", noop, { disabled: true })),
      ui.label("Icon buttons"), h_flex().gap(space.tight).child(ui.icon_button("i1", "search", "Search", noop)).child(ui.icon_button("i2", "layers", "Group by space", noop, { active: true })).child(ui.icon_button("i3", "settings", "Settings", noop)),
      ui.label("Segmented"), ui.segmented("seg", [["all", "All", 12], ["mine", "Mine", 4], ["done", "Done"]], this.view, (v, cx) => { this.view = v; cx.notify(); }),
      ui.label("Field"), h_flex().child(ui.field("f1", this.input, { icon: "search", focused: this.typing, trail: ui.kbd("/") })),
      ui.label("Toggles"), v_flex().gap(space.tight)
        .child(h_flex().h(28).child(ui.text("Play a sound when done").flex_1()).child(ui.toggle("t1", this.sound, (_e, cx) => { this.sound = !this.sound; cx.notify(); }, "Play a sound when done")))
        .child(h_flex().h(28).child(ui.text("Compact rows").flex_1()).child(ui.toggle("t2", this.compact, (_e, cx) => { this.compact = !this.compact; cx.notify(); }, "Compact rows"))),
    ];
  }

  figures(ui) {
    const days = [2, 5, 3, 0, 0, 7, 4, 6, 9, 3, 1, 0, 8, 6].map((value, i) => ({ value, label: `Day ${i + 1}` }));
    return [
      ui.card([h_flex().gap(space.roomy).child(ui.stat("Commits", 54, { note: "14 days" })).child(ui.stat("Failing", 2, { note: "of 31", tone: "bad" })), ui.columns("cols", days)]),
      ui.card([h_flex().justify_between().child(ui.label("Context used")).child(ui.mono("68%", { color: ui.c.ink })), ui.meter(0.68),
        h_flex().justify_between().child(ui.label("Disk")).child(ui.mono("91%", { color: ui.tone("bad").text })), ui.meter(0.91, { tone: "bad" })]),
      ui.card([ui.label("Checks"), ui.split_bar([{ value: 24, tone: "good", label: "Passed" }, { value: 2, tone: "bad", label: "Failed" }, { value: 5, tone: "working", label: "Running" }], { legend: true })]),
      ui.card([ui.pair("Model", "opus"), ui.pair("Folder", "~/code/herdr-mods")], { gap: 0 }),
    ];
  }

  messages(ui) {
    return [
      ui.notice("working", "Your branch is 3 commits behind main.", ui.button("n1", "Pull", () => {}, { kind: "ghost" })),
      ui.notice("bad", "Commit failed: nothing is staged."),
      v_flex().rounded(10).border(1).border_color(ui.c.line).bg(ui.t.popover).shadow_lg().child(ui.menu([
        { icon: "square-pen", label: "Rename", keys: "F2" }, { icon: "pin", label: "Pin to the top" }, "-", { icon: "x", label: "Close space", keys: "⌘W", danger: true }])),
      ui.label("Loading"), ui.skeleton(3),
      ui.card(ui.empty("clock", "No sessions yet", "Finished sessions show up here.", ui.button("e1", "Start one", () => {}, { icon: "plus" })), { pad: 0 }),
    ];
  }

  render() {
    const ui = kit(theme(), { width: this.width }), only = props()?.only;
    const measure = el => el.on_size_change((size, cx) => { this.width = size.width; cx.notify(); });
    if (ui.tier === "rail") return measure(ui.rail("kit-gallery", /** @type {const} */ (["blocked", "working", "done", "idle"]).map(s => ({ id: `rail-${s}`, tip: s, marks: ui.status(s), on_click: () => {} }))));
    const groups = [["status", "Status"], ["rows", "Rows"], ["controls", "Controls"], ["figures", "Figures"], ["messages", "Messages"]].filter(([id]) => !only || id === only);
    return measure(ui.panel("kit-gallery", [
      only ? null : ui.header({ title: "Design kit" }),
      v_flex().id("gallery-scroll").flex_1().min_h(0).overflow_y_scroll().px(space.wide).pt(only ? space.wide : 0).pb(space.gap).gap(space.gap)
        .children(groups.map(([id, label]) => v_flex().flex_none().gap(space.roomy)
          .when(!only, el => el.child(div().font_semibold().child(label))).children(this[id](ui)))),
    ]));
  }
}
