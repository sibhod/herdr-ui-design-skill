#!/usr/bin/env node
// The JSON files here are the source of truth for this repo's rulesets. GitHub doesn't read them by itself.
//   node .github/rulesets/sync.mjs          compare the files with GitHub; exits 1 if they differ
//   node .github/rulesets/sync.mjs --apply  make GitHub match the files (needs an admin; uses your `gh` sign-in)
// Rulesets are matched by name. One that's only on GitHub is reported, never deleted.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";

const dir = new URL(".", import.meta.url), apply = process.argv.includes("--apply");
const api = process.env.GITHUB_API_URL ?? "https://api.github.com";
const repo = process.env.GITHUB_REPOSITORY ?? "sibhod/herdr-ui-design-skill";
let token = process.env.GITHUB_TOKEN;
if (!token && apply) {
  try { token = execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim(); }
  catch { console.error("Sign in first: gh auth login"); process.exit(2); }
}
async function call(method, path, body) {
  const r = await fetch(`${api}/repos/${repo}/rulesets${path}`, { method, body: body && JSON.stringify(body), headers: {
    accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": "rulesets-sync", ...(token ? { authorization: `Bearer ${token}` } : {}) } });
  if (!r.ok) { console.error(`${method} ${path || "/"} failed: ${r.status} ${await r.text()}`); process.exit(2); }
  return r.json();
}

// GitHub adds defaults to what it stores, so only what a file says is compared.
const covers = (want, live) => Array.isArray(want) ? Array.isArray(live) && want.length === live.length && want.every(w => live.some(l => covers(w, l)))
  : want && typeof want === "object" ? Boolean(live) && Object.keys(want).every(k => covers(want[k], live[k])) : isDeepStrictEqual(want, live);
function differences(want, live) {
  // GitHub only shows who may bypass a rule to admins: without that, it can't be compared.
  return Object.keys(want).filter(k => !(k === "bypass_actors" && live[k] === undefined) && !covers(want[k], live[k]));
}

const files = readdirSync(dir).filter(f => f.endsWith(".json")).sort().map(f => ({ f, want: JSON.parse(readFileSync(new URL(f, dir), "utf8")) }));
const live = await call("GET", "?per_page=100&includes_parents=false");
let off = 0;
for (const { f, want } of files) {
  const found = live.find(r => r.name === want.name);
  const changed = found ? differences(want, await call("GET", `/${found.id}`)) : null;
  if (changed && !changed.length) { console.log(`ok       ${want.name}`); continue; }
  if (apply) {
    await (found ? call("PUT", `/${found.id}`, want) : call("POST", "", want));
    console.log(`${found ? "updated " : "created "} ${want.name}`);
  } else { off++; console.log(`${found ? `differs  ${want.name}: ${changed.join(", ")}` : `missing  ${want.name}`} (${f})`); }
}
for (const r of live) if (!files.some(({ want }) => want.name === r.name)) { off++; console.log(`extra    ${r.name}: on GitHub but not in a file. Add a file for it or delete it on GitHub.`); }
if (off) { if (!apply) console.log("\nTo make GitHub match the files: node .github/rulesets/sync.mjs --apply"); process.exit(1); }
