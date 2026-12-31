// Sample data for previews. Times are relative, so ages always look right.
// Give a mod its own by adding mods/<name>/preview.js with the same shape: it's merged over this.
const ago = m => Date.now() - m * 60000, unix = m => Math.floor(ago(m) / 1000);
const P = {
  claude: { key: "claude", name: "Claude Code", icon: "icons/claude.svg", tint: false, agent: true, shell: false, tile: null, color: null },
  codex: { key: "codex", name: "Codex", icon: "icons/codex.svg", tint: false, agent: true, shell: false, tile: null, color: null },
  opencode: { key: "opencode", name: "OpenCode", icon: "icons/opencode.svg", tint: true, agent: true, shell: false, tile: null, color: null },
  shell: { key: "shell", name: "Shell", icon: "icons/shell.svg", tint: true, agent: false, shell: true, tile: null, color: null },
};
const A = (n, space, space_name, tab_name, status, program, minutes, extra = {}) => ({
  address: `t${n}`, pane: `p${n}`, space, space_name, tab: `${space}-${n}`, tab_index: 1, tab_name, title: tab_name, status, since: ago(minutes),
  app: program.key, program, pane_name: null, seq: 100 - minutes, pinned: false, focused: false, ...extra });
export const agents = [
  A(1, "s1", "herdr-mods", "Run the migration on staging?", "blocked", P.claude, 4),
  A(2, "s2", "site", "Fix nav overflow on small screens", "done", P.codex, 12),
  A(3, "s1", "herdr-mods", "Polish the usage panel", "working", P.claude, 7, { focused: true }),
  A(4, "s3", "dotfiles", "Port zsh prompt to starship", "working", P.opencode, 21),
  A(5, "s2", "site", "Write release notes", "idle", P.claude, 95),
  A(6, "s3", "dotfiles", "Tidy tmux config", "idle", P.codex, 1500),
];
const tab = (id, index, name, status = null, active = false) => ({ id, index, name, named: true, active, status, panes: 1, zoomed: false, settled: false, settled_at: null, changed_at: null, working_since: null });
export const spaces = [
  { id: "s1", index: 1, name: "herdr-mods", named: true, folder: "/Users/you/code/herdr-mods", machine: null, branch: "feat/design-kit", active: true, status: "blocked", tabs: [tab("s1-1", 1, "migration", "blocked"), tab("s1-3", 2, "usage panel", "working", true)] },
  { id: "s2", index: 2, name: "site", named: true, folder: "/Users/you/code/site", machine: null, branch: "fix/nav-overflow", active: false, status: "done", tabs: [tab("s2-2", 1, "nav", "done", true), tab("s2-5", 2, "notes", "idle")] },
  { id: "s3", index: 3, name: "dotfiles", named: true, folder: "/Users/you/dotfiles", machine: null, branch: "main", active: false, status: "working", tabs: [tab("s3-4", 1, "prompt", "working", true), tab("s3-6", 2, "tmux", "idle")] },
];
export const panes = agents.map(a => ({ pane: a.pane, terminal: a.address, tab: a.tab, title: a.title, name: null, cwd: spaces.find(s => s.id === a.space).folder, branch: spaces.find(s => s.id === a.space).branch, status: a.status, app: a.app, program: a.program, focused: a.focused, zoomed: false, movable: false, scroll: null, program_background: null }));
export const terminals = agents.map(a => ({ address: a.address, state: "live", status: a.status, program: a.program, title: a.title, labels: {}, selection: null }));
export const focused = { space: "s1", tab: "s1-3", pane: "p3", terminal: "t3", shown: null, agent: null, cwd: "/Users/you/code/herdr-mods", selection: null };

const run = (n, conclusion) => Array.from({ length: n }, () => ({ conclusion }));
const pr = (number, title, login, minutes, additions, deletions, reviewDecision, checks, isDraft = false) => ({ number, title, author: { login }, isDraft, reviewDecision, statusCheckRollup: checks, additions, deletions, updatedAt: new Date(ago(minutes)).toISOString(), url: `https://github.com/you/herdr-mods/pull/${number}`, headRefName: `pr/${number}` });
const PRS = [
  pr(48, "Fold idle agents by default", "mika", 26, 84, 31, "APPROVED", run(12, "SUCCESS")),
  pr(47, "Show queue depth in the usage panel, with a warning past 80%", "you", 58, 212, 40, "REVIEW_REQUIRED", [...run(10, "SUCCESS"), ...run(2, "FAILURE")]),
  pr(45, "Read theme colors once per render", "jo", 190, 37, 52, "CHANGES_REQUESTED", run(12, "SUCCESS")),
  pr(49, "Keyboard navigation in the session picker", "you", 9, 156, 18, "REVIEW_REQUIRED", [...run(7, "SUCCESS"), ...run(5, "")]),
  pr(44, "Remember the panel's width per space", "mika", 1300, 61, 9, "REVIEW_REQUIRED", run(12, "SUCCESS")),
  pr(50, "Try a two-column board", "you", 3000, 430, 12, "", run(4, "SUCCESS"), true),
];
const COMMITS = [["a41f9c2", "Give waiting agents a card", "you", 22], ["9be07d1", "Move counts into section headings", "you", 75], ["3c58e60", "Fix truncation in long branch names", "mika", 240], ["e02ab77", "Add a rail for narrow sidebars", "you", 1500], ["77d1f0b", "Use theme colors for the split bar", "jo", 2900], ["51c9a3e", "Start the design kit", "you", 4400]];
const STAMPS = [2, 0, 1, 4, 3, 0, 0, 5, 2, 6, 3, 1, 4, 3].flatMap((n, i) => Array.from({ length: n }, (_, k) => unix((13 - i) * 1440 + 30 + k * 40)));
const STATUS = " M mods/usage/main.js\n M mods/usage/kit.js\n?? mods/usage/chart.js\n M layouts/desk.json\n D mods/old-usage/main.js\n?? themes/dusk.json\n";
export const exec = {
  "gh pr list": () => JSON.stringify(PRS),
  "git --no-optional-locks status": STATUS,
  "git --no-optional-locks rev-list": "1\t3\n",
  "git --no-optional-locks log --since": () => STAMPS.join("\n"),
  "git --no-optional-locks log -8": () => COMMITS.map(([h, s, a, m]) => [h, s, a, unix(m)].join("\x1f")).join("\n"),
  // What Herdr's own Changes panel asks for.
  "rev-parse --show-toplevel": "/Users/you/code/herdr-mods\n", "rev-parse --verify HEAD": "a41f9c2\n",
  "status --porcelain=v1 -z": () => STATUS.replace(/\n/g, "\0"),
  "--numstat -z": "24\t6\tmods/usage/main.js\0" + "11\t2\tmods/usage/kit.js\0" + "4\t4\tlayouts/desk.json\0" + "0\t88\tmods/old-usage/main.js\0",
  "--no-ext-diff": "@@ -12,4 +12,6 @@ render(cx) {\n   const t = theme();\n-  const width = 320;\n+  const ui = kit(t, { width: this.width });\n+  const used = this.used / this.limit;\n+\n   return v_flex()\n     .size_full()\n",
  "hc": { code: 1 },
};
export default { agents, spaces, panes, terminals, focused, exec };
