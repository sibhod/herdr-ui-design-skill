// Markdown for `TextView.markdown`, drawn with preview elements. Every piece of text goes in as a text node, never as HTML,
// so content from elsewhere can't run. Sizes, gaps and colors follow Herdr's text view (gpui-base `text/node.rs`).
// Tables show as source, images as their alt text, and HTML tags as text.

const DEEPEST = 20; // nesting past this is drawn as plain text
const BULLETS = ["•", "◦", "▪", "‣", "⁃"];
const HEADINGS = [[1.8, 1.25, 1.1], [4 / 3, 1.35, 1.6], [17 / 15, 1.35, 1.4], [1, 1.35, 1.4], [14 / 15, 1.35, 1.4], [13 / 15, 1.35, 1.4]]; // size, line height, gap above
const GAP = 12;

// ——— Blocks
const FENCE = /^ {0,3}(`{3,}(?=[^`]*$)|~{3,})\s*(.*)$/, HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/, RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const QUOTE = /^ {0,3}> ?/, ITEM = /^( {0,3})([-*+]|\d{1,9}[.)])( +|$)(.*)$/, TABLE = /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/;
const REF = /^ {0,3}\[([^\[\]]+)\]:[ \t]*(?:<([^<>]*)>|(\S+))(?:[ \t]+(?:"[^"]*"|'[^']*'|\([^()]*\)))?[ \t]*$/;
const blank = line => !line.trim();
const indentOf = line => line.length - line.trimStart().length;
const refKey = s => s.trim().replace(/\s+/g, " ").toLowerCase();
const untab = line => line.replace(/^(\s*(?:[-*+]|\d{1,9}[.)]))\t/, "$1 ").replace(/^[ \t]+/, w => w.replace(/\t/g, "    "));
const starts = line => FENCE.test(line) || HEADING.test(line) || RULE.test(line) || QUOTE.test(line);
// A list can cut a paragraph short only if its first item has text and, when numbered, starts at 1.
const interrupts = line => { const m = ITEM.exec(line); return starts(line) || (m && m[4] && (!/\d/.test(m[2]) || parseInt(m[2]) === 1)); };

function blocks(lines, refs, depth = 0) {
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    let m;
    if (blank(line)) { i++; continue; }
    if (indentOf(line) >= 4) {
      const code = [];
      while (i < lines.length && (blank(lines[i]) || indentOf(lines[i]) >= 4)) code.push(lines[i++].slice(4));
      out.push({ type: "code", text: code.join("\n").trimEnd() });
    } else if ((m = FENCE.exec(line))) {
      const pad = indentOf(line), code = [], fence = m[1], lang = m[2].trim().split(/\s/)[0];
      const ends = l => indentOf(l) < 4 && l.trim().length >= fence.length && [...l.trim()].every(c => c === fence[0]);
      for (i++; i < lines.length && !ends(lines[i]); i++) code.push(lines[i].slice(Math.min(pad, indentOf(lines[i]))));
      i++;
      out.push({ type: "code", text: code.join("\n"), lang });
    } else if ((m = HEADING.exec(line))) {
      out.push({ type: "heading", level: m[1].length, text: (m[2] ?? "").trim().replace(/(^|[ \t])#+$/, "").trim() });
      i++;
    } else if (RULE.test(line)) {
      out.push({ type: "rule" });
      i++;
    } else if (QUOTE.test(line) && depth < DEEPEST) {
      const inner = [];
      while (i < lines.length && (QUOTE.test(lines[i]) || (!blank(lines[i]) && !blank(inner.at(-1)) && !interrupts(lines[i])))) inner.push(lines[i++].replace(QUOTE, ""));
      out.push({ type: "quote", kids: blocks(inner, refs, depth + 1) });
    } else if ((m = ITEM.exec(line)) && depth < DEEPEST) {
      const mark = m[2].at(-1), ordered = /\d/.test(m[2]), list = { type: "list", ordered, start: ordered ? parseInt(m[2]) : 1, items: [] };
      while (i < lines.length && (m = ITEM.exec(lines[i])) && m[2].at(-1) === mark && !RULE.test(lines[i])) {
        const pad = m[1].length + m[2].length + (m[3].length > 4 || !m[3] ? 1 : m[3].length);
        const inner = [lines[i++].slice(pad)];
        while (i < lines.length && (blank(lines[i]) || indentOf(lines[i]) >= pad || (!blank(inner.at(-1)) && !ITEM.test(lines[i]) && !starts(lines[i])))) {
          inner.push(lines[i].slice(Math.min(pad, indentOf(lines[i]))));
          i++;
        }
        const task = /^\[([ xX])\][ \t]+(?=\S)/.exec(inner[0]);
        if (task) inner[0] = inner[0].slice(task[0].length);
        list.items.push({ done: task ? task[1] !== " " : null, kids: blocks(inner, refs, depth + 1) });
      }
      out.push(list);
    } else if (line.includes("|") && lines[i + 1]?.includes("|") && TABLE.test(lines[i + 1])) {
      const rows = [];
      while (i < lines.length && !blank(lines[i]) && !starts(lines[i])) rows.push(lines[i++]);
      out.push({ type: "code", text: rows.join("\n") });
    } else if ((m = REF.exec(line))) {
      const key = refKey(m[1]);
      if (!refs.has(key)) refs.set(key, m[2] ?? m[3]);
      i++;
    } else {
      const text = [line.trimStart()];
      let level = 0;
      for (i++; i < lines.length && !blank(lines[i]); i++) {
        const under = /^ {0,3}(=+|-+)[ \t]*$/.exec(lines[i]);
        if (under) { level = under[1][0] === "=" ? 1 : 2; i++; break; }
        if (interrupts(lines[i])) break;
        text.push(lines[i].trimStart());
      }
      out.push({ type: level ? "heading" : "paragraph", level, text: text.join("\n").trimEnd() });
    }
  }
  return out;
}

// ——— Inline
const TARGET = /\(\s*(?:<([^<>\n]*)>|((?:[^\s()\\]|\\.|\((?:[^\s()\\]|\\.)*\))*))(?:\s+(?:"[^"]*"|'[^']*'|\([^()]*\)))?\s*\)/y;
const ANGLE = /<([a-z][a-z0-9+.-]{1,31}:[^\s<>]*)>/iy, BARE = /(?:https?:\/\/|www\.)[^\s<]+/iy;
const ESCAPED = /\\([!-/:-@[-`{-~])/g, ENTITY = /&(?:(amp|lt|gt|quot|apos|nbsp)|#(\d{1,7})|#x([0-9a-f]{1,6}));/gi;
const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
const point = n => n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "\ufffd";
const entities = s => s.replace(ENTITY, (_, name, dec, hex) => name ? NAMED[name.toLowerCase()] : point(dec ? +dec : parseInt(hex, 16)));
const plain = s => entities(s.replace(ESCAPED, "$1"));
const stick = (re, s, i) => { re.lastIndex = i; return re.exec(s); };
const word = c => c !== undefined && /[\p{L}\p{N}_]/u.test(c);
const space = c => c === undefined || /\s/.test(c);

/** Text → [{ text, bold, italic, strike, code } | { url, kids }]. */
function inline(s, refs, style = {}, depth = 0, inLink = false) {
  const out = [], codes = new Map(), pairs = new Map(), open = [], missing = new Set();
  let text = "";
  const flush = () => { if (text) out.push({ ...style, text: entities(text) }); text = ""; };
  const add = node => { flush(); out.push(node); };
  const run = i => { let n = i; while (s[n] === s[i]) n++; return n - i; };

  // Code spans and brackets are matched once up front, so unclosed marks stay cheap.
  const ticks = new Map(), seen = new Map();
  for (let i = 0; i < s.length; i++) if (s[i] === "`") { const n = run(i); if (!ticks.has(n)) ticks.set(n, []); ticks.get(n).push(i); i += n - 1; }
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "\\") i++;
    else if (s[i] === "`") {
      const n = run(i), at = ticks.get(n) ?? [];
      let k = seen.get(n) ?? 0;
      while (k < at.length && at[k] <= i) k++;
      seen.set(n, k);
      if (k < at.length) { codes.set(i, [n, at[k]]); i = at[k] + n - 1; } else i += n - 1;
    } else if (s[i] === "[") open.push(i);
    else if (s[i] === "]" && open.length) pairs.set(open.pop(), i);
  }

  const close = (from, ch, want) => {
    for (let j = from; j < s.length; j++) {
      if (s[j] === "\\") { j++; continue; }
      if (codes.has(j)) { const [n, end] = codes.get(j); j = end + n - 1; continue; }
      if (s[j] !== ch) continue;
      const n = run(j);
      if ((n === want || (n === 3 && ch !== "~")) && j > from && !space(s[j - 1]) && !(ch === "_" && word(s[j + n]))) return j + n - want;
      j += n - 1;
    }
    return -1;
  };

  for (let i = 0; i < s.length;) {
    const c = s[i];
    let m;
    if (c === "\\" && s[i + 1] === "\n") { text += "\n"; i += 2; continue; }
    if (c === "\\" && /[!-/:-@[-`{-~]/.test(s[i + 1] ?? "")) { add({ ...style, text: s[i + 1] }); i += 2; continue; }
    if (c === "\n") { const hard = text.endsWith("  "); text = text.trimEnd() + (hard ? "\n" : " "); i++; continue; }
    if (c === "`") {
      const n = run(i), hit = codes.get(i);
      if (!hit) { text += s.slice(i, i + n); i += n; continue; }
      let code = s.slice(i + n, hit[1]).replace(/\n/g, " ");
      if (code.trim() && code.startsWith(" ") && code.endsWith(" ")) code = code.slice(1, -1);
      add({ ...style, code: true, text: code });
      i = hit[1] + n;
      continue;
    }
    const image = c === "!" && s[i + 1] === "[", at = image ? i + 1 : i;
    if (s[at] === "[" && pairs.has(at)) {
      const end = pairs.get(at), label = s.slice(at + 1, end);
      let url, next = end + 1;
      if ((m = stick(TARGET, s, next))) { url = m[1] ?? m[2]; next = TARGET.lastIndex; }
      else {
        const named = s[next] === "[" && pairs.has(next) ? s.slice(next + 1, pairs.get(next)) : null;
        url = refs.get(refKey(named || label));
        if (named !== null) next = pairs.get(next) + 1;
      }
      if (url !== undefined) {
        if (image) add({ ...style, text: plain(label) || "image" });
        else if (inLink || depth >= DEEPEST) text += label;
        else add({ url: plain(url), kids: inline(label, refs, style, depth + 1, true) });
        i = next;
        continue;
      }
    }
    if (c === "<" && !inLink && (m = stick(ANGLE, s, i))) { add({ url: m[1], kids: [{ ...style, text: m[1] }] }); i = ANGLE.lastIndex; continue; }
    if (/[hw]/i.test(c) && !inLink && !word(s[i - 1]) && (m = stick(BARE, s, i))) {
      let url = m[0];
      for (let before; before !== url;) {
        before = url;
        url = url.replace(/[?!.,:;*_~'"]$/, "");
        if (url.endsWith(")") && url.split(")").length > url.split("(").length) url = url.slice(0, -1);
      }
      add({ url: entities(/^www/i.test(url) ? `http://${url}` : url), kids: [{ ...style, text: entities(url) }] });
      i += url.length;
      continue;
    }
    if (c === "*" || c === "_" || c === "~") {
      const n = run(i), want = c === "~" ? n : n === 1 ? 1 : 2, key = c + want;
      if (n <= (c === "~" ? 2 : 3) && depth < DEEPEST && !missing.has(key) && !space(s[i + n]) && !(c === "_" && word(s[i - 1]))) {
        const end = close(i + want, c, want);
        if (end > 0) {
          flush();
          out.push(...inline(s.slice(i + want, end), refs, { ...style, [c === "~" ? "strike" : want === 2 ? "bold" : "italic"]: true }, depth + 1, inLink));
          i = end + want;
          continue;
        }
        missing.add(key);
      }
      text += s.slice(i, i + n);
      i += n;
      continue;
    }
    text += c;
    i++;
  }
  flush();
  return out;
}

// ——— Drawing
const MONO = '"JetBrains Mono", ui-monospace, monospace';

/** Elements for `source`. `div` makes one; `follow(url, cx)` runs when a link is clicked. */
export function markdown(source, div, follow) {
  const refs = new Map();
  const tree = blocks(String(source).replace(/\r\n?/g, "\n").split("\n").map(untab), refs);

  const piece = n => {
    const el = div().set({ display: "inline" });
    if (n.url !== undefined) {
      return el.set({ color: "var(--gk-link)", cursor: "pointer", textDecoration: "underline 1px color-mix(in srgb, var(--gk-link) 40%, transparent)" }).role("link")
        .on_click((_event, cx) => { cx.stop_propagation(); follow(n.url, cx); }).children(n.kids.map(piece));
    }
    if (n.bold) el.font_bold();
    if (n.italic) el.italic();
    if (n.strike) el.line_through();
    if (n.code) el.set({ fontFamily: MONO, background: "var(--gk-code)" });
    return el.child(n.text);
  };
  const line = text => div().set({ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }).children(inline(text, refs).map(piece));

  const marker = (list, i, depth) => {
    if (!list.ordered) return BULLETS[Math.min(depth, BULLETS.length - 1)];
    let n = list.start + i, letters = "";
    if (!depth || !list.start) return `${n}.`;
    for (; n > 0; n = Math.floor(n / 26)) letters = String.fromCharCode((depth === 1 ? 65 : 97) + --n % 26) + letters;
    return `${letters}.`;
  };
  const check = done => div().flex_none().flex().items_center().mr(8).set({ height: "1.618em" }).role("checkbox").checked(done)
    .child(div().flex().items_center().justify_center().size(15).rounded(4).border(1.5).text_size(11).line_height(1)
      .set(done ? { borderColor: "var(--gk-link)", background: "var(--gk-link)", color: "var(--gk-on-link)" } : { borderColor: "var(--gk-muted)" }).child(done ? "✓" : " "));

  // `depth` counts the lists around a block. Blocks inside an item sit close together, as in Herdr.
  const draw = (nodes, depth) => nodes.map((n, i) => {
    const last = i === nodes.length - 1, prev = nodes[i - 1], gap = last || depth ? 0 : GAP;
    if (n.type === "heading") {
      const [size, height, above] = HEADINGS[n.level - 1];
      const top = !prev || depth ? 0 : prev.type === "heading" ? "0.25em" : prev.type === "rule" ? `max(0px, ${above}em - ${1.6 / size}em)` : `max(0px, ${above}em - ${GAP}px)`;
      const el = line(n.text).set({ fontSize: `${size}em`, lineHeight: String(height), fontWeight: 600, paddingTop: top, paddingBottom: last ? 0 : "0.35em" }).role("heading");
      if (n.level === 6) el.text_color("var(--gk-muted)");
      el.attrs["aria-level"] = n.level;
      return el;
    }
    if (n.type === "rule") {
      return div().set({ paddingTop: !prev || depth ? 0 : `max(0px, 1.6em - ${GAP}px)`, paddingBottom: last ? 0 : "1.6em" }).child(div().h(1).bg("var(--gk-border)"));
    }
    if (n.type === "quote") return div().mb(gap).border_l_2().border_color("var(--gk-border)").text_color("var(--gk-muted)").set({ paddingLeft: "0.9em" }).children(draw(n.kids, depth));
    if (n.type === "code") {
      const label = n.lang && div().absolute().top(6).left(16).text_size(12).set({ lineHeight: "16px", fontFamily: '"Herdr Geist", "Geist", sans-serif' }).text_color("var(--gk-muted)").child(n.lang);
      return div().mb(gap).px(16).pt(n.lang ? 28 : 14).pb(14).border_1().border_color("var(--gk-border)").bg("var(--gk-code)").text_size(13)
        .set({ fontFamily: MONO, lineHeight: "1.6", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }).children(label ? [label] : []).child(n.text || " ");
    }
    if (n.type === "list") {
      return div().mb(gap).role("list").children(n.items.map((item, k) => div().flex().items_start().set({ paddingTop: k ? "0.25em" : 0 }).role("list_item")
        .child(item.done === null ? div().flex_none().text_right().text_color("var(--gk-muted)").set({ minWidth: "1.4em", paddingRight: "0.42em" }).child(marker(n, k, depth)) : check(item.done))
        .child(div().flex_auto().min_w(0).set(item.done ? { color: "var(--gk-muted)" } : {}).children(draw(item.kids, depth + 1)))));
    }
    return line(n.text).mb(gap);
  });
  return draw(tree, 0);
}
