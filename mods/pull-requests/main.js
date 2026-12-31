// Pull requests for the shown space's repo, through the GitHub CLI (`gh`).
import { View } from "gpui-kit";
import { h_flex, v_flex, InputState } from "gpui-base";
import { exec, spaces, theme, window } from "herdr";
import { kit, space, age } from "./kit.js";

const FIELDS = "number,title,author,isDraft,reviewDecision,statusCheckRollup,additions,deletions,updatedAt,url,headRefName";
const BAD = ["FAILURE", "ERROR", "TIMED_OUT", "CANCELLED"];

function checks(pr) {
  const n = { good: 0, bad: 0, running: 0 };
  for (const c of pr.statusCheckRollup ?? []) {
    const result = c.conclusion || c.state;
    if (BAD.includes(result)) n.bad++; else if (["SUCCESS", "NEUTRAL", "SKIPPED"].includes(result)) n.good++; else n.running++;
  }
  return { ...n, total: n.good + n.bad + n.running };
}
/** What a person has to do about it, not GitHub's word for it. */
function verdict(pr) {
  const c = checks(pr);
  if (pr.isDraft) return { group: "draft", label: "Draft", tone: "neutral" };
  if (c.bad) return { group: "act", label: "Checks failed", tone: "bad" };
  if (pr.reviewDecision === "CHANGES_REQUESTED") return { group: "act", label: "Changes asked", tone: "working" };
  if (pr.reviewDecision === "APPROVED" && !c.running) return { group: "act", label: "Ready to merge", tone: "good" };
  return { group: "wait", label: c.running ? "Checks running" : "In review", tone: "accent" };
}

export default class PullRequests extends View {
  init(_props, cx) {
    this.prs = []; this.filter = "act"; this.query = "";
    this.input = InputState.new({ placeholder: "Filter pull requests" });
    this.input.on("change", (_e, cx) => { this.query = this.input.value().toLowerCase(); cx.notify(); });
    this.input.on("focus", (_e, cx) => { this.typing = true; cx.notify(); });
    this.input.on("blur", (_e, cx) => { this.typing = false; cx.notify(); });
    this.load(cx);
    cx.timer.every(60000, cx => { if (window()?.visible) this.load(cx); });
  }

  load(cx) {
    const place = spaces().find(s => s.active);
    this.place = place?.id;
    if (!place || this.loading) return;
    this.loading = true;
    cx.spawn(async cx => {
      try {
        const r = await exec("gh", ["pr", "list", "--limit", "50", "--json", FIELDS], { cwd: place.folder, on: place.machine });
        if (r.code !== 0) throw new Error(r.stderr.trim() || "gh failed");
        this.prs = JSON.parse(r.stdout); this.error = null;
      } catch (e) { this.prs = []; this.error = String(e.message ?? e); }
      this.loading = false; this.loaded = true;
      cx.notify();
    });
  }

  pr(ui, pr) {
    const v = verdict(pr), c = checks(pr), wide = ui.tier === "wide";
    const size = h_flex().flex_none().gap(space.tight).child(ui.mono(`+${pr.additions}`, { color: ui.tone("good").text })).child(ui.mono(`−${pr.deletions}`, { color: ui.tone("bad").text }));
    return v_flex().id(`pr-${pr.number}`).flex_none().px(space.base).py(10).gap(7).rounded(8).cursor_pointer()
      .hover(s => s.bg(ui.t.hover)).tooltip(pr.headRefName).on_click((_e, cx) => cx.open_url(pr.url))
      .child(h_flex().items_start().gap(space.base)
        .child(ui.mono(`#${pr.number}`, { color: ui.c.faint }).pt(1))
        .child(ui.text(pr.title).flex_1().font_medium())
        .when(wide, el => el.child(size)))
      .child(h_flex().gap(space.base).items_center().flex_wrap()
        .child(ui.badge(v.label, { tone: v.tone }))
        .when(c.total > 0, el => el.child(h_flex().gap(space.snug).items_center().tooltip(`${c.good} passed, ${c.bad} failed, ${c.running} running`)
          .child(v_flex().w(ui.tier === "narrow" ? 36 : 56).child(ui.split_bar([{ value: c.good, tone: "good" }, { value: c.bad, tone: "bad" }, { value: c.running, tone: "working" }], { h: 4 })))
          .child(ui.mono(`${c.good}/${c.total}`, { color: ui.c.faint }))))
        .when(ui.tier !== "narrow", el => el.child(ui.label(`${pr.author.login} · ${age(Date.now() - Date.parse(pr.updatedAt))}`)))
        .when(ui.tier === "regular", el => el.child(h_flex().flex_1().justify_end().child(size))));
  }

  render(cx) {
    if (spaces().find(s => s.active)?.id !== this.place) this.load(cx);
    const ui = kit(theme(), { width: this.width });
    const measure = el => el.on_size_change((size, cx) => { this.width = size.width; cx.notify(); });
    const in_group = g => this.prs.filter(p => verdict(p).group === g);
    if (ui.tier === "rail") return measure(ui.rail("pull-requests", in_group("act").map(p => ({
      id: `rail-${p.number}`, tip: `#${p.number} ${p.title}: ${verdict(p).label}`, on_click: (_e, cx) => cx.open_url(p.url),
      marks: h_flex().h(20).px(space.tight).items_center().rounded(4).bg(ui.tone(verdict(p).tone).fill).child(ui.mono(String(p.number), { color: ui.tone(verdict(p).tone).text })),
    }))));
    const shown = in_group(this.filter).filter(p => !this.query || `${p.number} ${p.title} ${p.author.login}`.toLowerCase().includes(this.query));
    const body = !this.loaded ? ui.skeleton(5)
      : this.error ? ui.empty("git-compare", "Can't read pull requests", this.error, ui.button("retry", "Try again", (_e, cx) => this.load(cx)))
      : shown.length ? shown.map((p, i) => i ? [v_flex().flex_none().px(space.base).child(ui.divider()), this.pr(ui, p)] : [this.pr(ui, p)]).flat()
      : ui.empty("circle-check", this.query ? "No match" : "Nothing here", this.query ? "Try a number, a word or a name." : "No pull requests in this list.");
    const tabs = [["act", ui.tier === "narrow" ? "Act" : "Your move"], ["wait", "Waiting"], ["draft", "Drafts"]];
    return measure(ui.panel("pull-requests", [
      ui.header({ title: "Pull requests", actions: ui.icon_button("open-all", "git-branch", "Open on GitHub", (_e, cx) => { const u = this.prs[0]?.url; if (u) cx.open_url(u.replace(/\/pull\/.*/, "/pulls")); }) }),
      v_flex().flex_none().px(space.base).pb(space.base).gap(space.base)
        .child(h_flex().child(ui.field("pr-filter", this.input, { icon: "search", focused: this.typing })))
        .child(ui.segmented("pr-tabs", tabs.map(([id, label]) => [id, label, in_group(id).length]), this.filter, (v, cx) => { this.filter = v; cx.notify(); })),
      ui.scroll("pr-list", body),
    ]));
  }
}
