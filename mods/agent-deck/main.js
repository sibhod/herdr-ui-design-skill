// Agent deck: who needs you first, everyone else in order. Live data, no setup.
import { View } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, theme, run, setAgentOrder, window } from "herdr";
import { kit, space, urgency, age } from "./kit.js";

/** @type {[string, string, import("./kit.js").Tone?][]} */
const GROUPS = [["done", "Done", "done"], ["working", "Working", "working"], ["idle", "Idle"]];
const title = a => a.title || a.tab_name || a.program.name;

export default class AgentDeck extends View {
  init(_props, cx) {
    this.folded = { idle: false };
    // Ages move even when nothing else does.
    cx.timer.every(30000, cx => { if (window()?.visible) cx.notify(); });
  }

  open(a) { run("pane.focus", { pane: a.pane }); }
  since(a) { return a.since ? age(Date.now() - a.since) : ""; }

  rail(ui, all) {
    return ui.rail("agent-deck", all.map(a => ({ id: `rail-${a.address}`, tip: `${a.space_name}: ${title(a)}`, selected: a.focused,
      marks: [ui.program(a.program, 15), ui.status(a.status)], on_click: () => this.open(a) })));
  }

  /** An agent that's waiting gets a card and its way out. */
  waiting(ui, a) {
    return ui.card([
      h_flex().gap(space.base).items_center().child(ui.program(a.program)).child(ui.text(a.space_name, { color: ui.c.muted }).flex_1().truncate())
        .child(ui.mono(this.since(a), { color: ui.c.faint })),
      ui.text(title(a)).font_medium(),
      h_flex().mt(space.hair).gap(space.snug)
        .child(ui.button(`answer-${a.address}`, "Answer", () => this.open(a), { kind: "primary", grow: ui.tier === "narrow" }))
        .child(ui.button(`peek-${a.address}`, "Peek", () => run("terminal.peek", { terminal: a.address }), { grow: ui.tier === "narrow" })),
    ], { tone: "blocked" });
  }

  render() {
    const ui = kit(theme(), { width: this.width });
    const all = [...agents()].sort((a, b) => urgency(b.status) - urgency(a.status) || b.seq - a.seq);
    setAgentOrder(all.map(a => a.address));
    const by = status => all.filter(a => a.status === status), blocked = by("blocked");
    const measure = el => el.on_size_change((size, cx) => { this.width = size.width; cx.notify(); });
    if (ui.tier === "rail") return measure(this.rail(ui, all));

    const groups = GROUPS.filter(([s]) => by(s).length).flatMap(([status, label, tone]) => {
      const open = !this.folded[status];
      return [
        ui.section(`section-${status}`, label, { count: by(status).length, tone, open, on_toggle: (_e, cx) => { this.folded[status] = open; cx.notify(); } }),
        ...(open ? by(status).map(a => ui.row(`agent-${a.address}`, {
          lead: ui.program(a.program), title: title(a), detail: `${a.space_name} · ${a.program.name}`,
          meta: this.since(a), trail: ui.status(a.status), selected: a.focused, quiet: status === "idle", on_click: () => this.open(a),
        })) : []),
      ];
    });
    return measure(ui.panel("agent-deck", [
      ui.header({ title: "Agents", count: all.length }),
      all.length ? v_flex().flex_none().px(space.wide).pb(space.base).child(ui.split_bar([
        { value: blocked.length, tone: "blocked", label: "need you" }, { value: by("done").length, tone: "done", label: "done" },
        { value: by("working").length, tone: "working", label: "working" }, { value: by("idle").length, tone: "neutral", label: "idle" },
      ], { legend: ui.tier !== "narrow" })) : null,
      all.length ? ui.scroll("agent-list", [
        blocked.length ? v_flex().flex_none().pt(space.tight).gap(space.base).children(blocked.map(a => this.waiting(ui, a))) : null, ...groups,
      ]) : ui.empty("terminal", "No agents running", "Start one from the + menu and it shows up here."),
    ]));
  }
}
