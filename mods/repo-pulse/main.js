// Repo pulse: where the shown space's repo stands. Reads git only, changes nothing.
import { View } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { exec, spaces, theme, window } from "herdr";
import { kit, space, age } from "./kit.js";

const DAYS = 14, DAY = 86400000;
const KINDS = { M: ["Edited", "working"], A: ["New", "good"], D: ["Removed", "bad"] };
const kind = xy => xy === "??" || xy.includes("A") ? "A" : xy.includes("D") ? "D" : "M";

export default class RepoPulse extends View {
  init(_props, cx) {
    this.load(cx);
    cx.timer.every(20000, cx => { if (window()?.visible) this.load(cx); });
  }

  load(cx) {
    const place = spaces().find(s => s.active);
    this.place = place?.id;
    if (!place || this.loading) return;
    this.loading = true;
    const git = (...args) => exec("git", ["--no-optional-locks", ...args], { cwd: place.folder, on: place.machine });
    cx.spawn(async cx => {
      try {
        const [status, recent, stamps, ahead] = await Promise.all([
          git("status", "--porcelain=v1"), git("log", "-8", "--format=%h%x1f%s%x1f%an%x1f%ct"),
          git("log", `--since=${DAYS}.days`, "--format=%ct"), git("rev-list", "--left-right", "--count", "@{upstream}...HEAD"),
        ]);
        if (status.code !== 0) throw new Error("Not a git repository");
        const lines = r => r.code === 0 ? r.stdout.split("\n").filter(Boolean) : [];
        this.files = lines(status).map(l => ({ kind: kind(l.slice(0, 2)), path: l.slice(3) }));
        this.commits = lines(recent).map(l => { const [hash, subject, author, at] = l.split("\x1f"); return { hash, subject, author, at: at * 1000 }; });
        const now = Date.now(), counts = Array(DAYS).fill(0);
        for (const s of lines(stamps)) { const i = DAYS - 1 - Math.floor((now - s * 1000) / DAY); if (i >= 0) counts[i]++; }
        this.days = counts.map((value, i) => ({ value, label: i === DAYS - 1 ? "Last 24 hours" : `${DAYS - 1 - i}d ago` }));
        this.sync = ahead.code === 0 ? ahead.stdout.trim().split(/\s+/).map(Number) : null;
        this.error = null;
      } catch (e) { this.error = String(e.message ?? e); }
      this.loading = false; this.loaded = true;
      cx.notify();
    });
  }

  activity(ui) {
    const total = this.days.reduce((n, d) => n + d.value, 0);
    return ui.card([
      h_flex().items_start().gap(space.roomy)
        .child(ui.stat("Commits, 14 days", total))
        .child(ui.stat("Changed files", this.files.length)),
      ui.columns("pulse-days", this.days, { h: { narrow: 36, wide: 84 }[ui.tier] ?? 52 }),
      h_flex().justify_between().child(ui.label("14 days ago")).child(ui.label("Today")),
    ]).flex_1().when(ui.tier === "wide", el => el.min_w(230));
  }

  changes(ui) {
    const parts = Object.entries(KINDS).map(([k, [label, tone]]) => ({ label, tone, value: this.files.filter(f => f.kind === k).length }));
    return ui.card([
      h_flex().justify_between().child(ui.label("Working tree")).child(this.files.length ? ui.badge("Uncommitted", { tone: "working" }) : ui.badge("Clean", { tone: "good" })),
      ...(this.files.length ? [ui.split_bar(parts, { legend: true })] : []),
      v_flex().children(this.files.slice(0, 4).map(f => {
        const cut = f.path.lastIndexOf("/") + 1;
        return h_flex().h(22).gap(space.base).items_center().tooltip(f.path).child(ui.mono(f.kind, { color: ui.tone(KINDS[f.kind][1]).text }))
          .child(h_flex().flex_1().min_w(0).child(ui.text(f.path.slice(0, cut), { color: ui.c.faint }).truncate()).child(ui.text(f.path.slice(cut)).flex_none()));
      })),
      ...(this.files.length > 4 ? [ui.label(`${this.files.length - 4} more`)] : []),
    ], { gap: space.snug }).flex_1().when(ui.tier === "wide", el => el.min_w(230));
  }

  render(cx) {
    const place = spaces().find(s => s.active);
    if (place?.id !== this.place) this.load(cx);
    const ui = kit(theme(), { width: this.width });
    const [behind, ahead] = this.sync ?? [0, 0];
    const measure = el => el.on_size_change((size, cx) => { this.width = size.width; cx.notify(); });
    if (ui.tier === "rail") return measure(ui.rail("repo-pulse", [
      { id: "rail-branch", tip: `${place?.name ?? "No space"}: ${place?.branch ?? "detached"}`, marks: ui.icon("git-branch") },
      ...(!this.loaded || this.error ? [] : [
        { id: "rail-files", tip: `${this.files.length} changed files`, marks: ui.badge(String(this.files.length), { tone: this.files.length ? "working" : "good" }) },
        ...(ahead ? [{ id: "rail-ahead", tip: `${ahead} commits to push`, marks: ui.badge(`+${ahead}`, { tone: "accent" }) }] : []),
        ...(behind ? [{ id: "rail-behind", tip: `${behind} commits to pull`, marks: ui.badge(`−${behind}`, { tone: "working" }) }] : []),
      ]),
    ]));
    const cards = () => [this.activity(ui), this.changes(ui)];
    return measure(ui.panel("repo-pulse", [
      ui.header({ title: place?.name ?? "No space", actions: this.loaded && !this.error
        ? [behind ? ui.badge(`${behind} behind`, { tone: "working" }) : null, ahead ? ui.badge(`${ahead} ahead`, { tone: "accent" }) : null].filter(Boolean) : [] }),
      !this.loaded ? ui.skeleton(6) : this.error ? ui.empty("git-branch", "No repo here", this.error) : ui.scroll("pulse", [
        h_flex().flex_none().px(space.base).pb(space.roomy).gap(space.snug).items_center().child(ui.icon("git-branch", { size: 13 }))
          .child(ui.mono(place?.branch ?? "detached")),
        ui.tier === "wide" ? h_flex().flex_none().items_stretch().gap(space.base).children(cards()) : v_flex().flex_none().gap(space.base).children(cards()),
        ui.section("commits", "Recent commits"),
        ...this.commits.map(k => ui.row(`commit-${k.hash}`, { title: k.subject, detail: `${k.hash} · ${k.author}`, meta: age(Date.now() - k.at) })),
      ]),
    ]));
  }
}
