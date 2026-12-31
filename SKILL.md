---
name: herdr-ui
description: Design, build, restyle or review the interface of a Herdr mod (a panel, sidebar, pane header, menu or dialog in the Herdr desktop app) with the Herdr design kit. Use for any visual work on Herdr mods or layouts, for mockups of Herdr panels, and for putting mods on a canvas with a theme picker and resizable frame.
---

# Building Herdr interfaces

A Herdr mod is JavaScript that describes GPUI elements: `h_flex().gap(8).child("text")`. There is no DOM, HTML or CSS. This kit wraps those elements in components, and its preview runs the same mod file as HTML. The prototype is the shipped code: never mock a panel up in HTML and translate it.

## Set up

This skill's folder is a read-only cache. Copy it somewhere you can write first, and run every command below from that copy:

```sh
cp -r <this skill's folder> ./herdr-design-kit && cd herdr-design-kit
```

If the person already has a `herdr-design-kit` folder, use theirs: they may have changed it.

## Before writing

1. Read `STYLE.md`, then the JSDoc in `kit/kit.js`. That is the whole component API.
2. Read the closest example: `mods/agent-deck` (live data, all four widths), `mods/pull-requests` (loading, errors, filter, tabs), `mods/repo-pulse` (figures, git).
3. If the person gave you mods, read all of their code, and look at every screenshot. List what each panel shows and does before changing it.
4. The truth about elements and data is `gpui-kit.d.ts` and `herdr.d.ts`: in `~/.config/herdr-app`, or in `api/` of https://github.com/herdrdev/herdr-app. Look a method up before using one the kit doesn't.

## Building

- New: `node tools/kit.mjs new <name>`. Existing: put a copy of the mod in `mods/<name>` and copy `kit/kit.js` into it. A mod can only import its own files.
- In `render`: `const ui = kit(theme(), { width: this.width })`. Put `.on_size_change((size, cx) => { this.width = size.width; cx.notify(); })` on the root, and return `ui.rail(…)` when `ui.tier === "rail"`.
- Use a kit component where one exists. If you need a new one, build it from `ui.c`, `ui.tone()` and the exported scales, and offer to add it to `kit/kit.js`.
- Everything clickable, scrollable, or with a tooltip needs a unique `.id()`.
- Slow work goes in `cx.spawn` with `exec`. Never keep a `cx` for later. Never animate with a timer.
- Add `mods/<name>/preview.js` with sample data (README, "Sample data"). Cover a long name, an empty list and a failure.

**Restyling:** keep the mod's data, commands, keys and ids exactly as they are, and change only what `render` draws. Say which behavior you left alone. Never edit Herdr's shipped mods: clone first with `herdr-app do mod.clone '{"name":"files","as":"my-files"}'`.

## Showing it

**On the person's computer:** `node preview/server.mjs`, then http://localhost:4400. It also loads `~/.config/herdr-app/mods`. Views open directly: `/?mod=<name>&view=sizes&theme=paper`, `view=themes`, `view=one&w=368&h=720`.

**In Claude, on a canvas:** create a Design artifact (or use the one they have open), then fill its files with

```sh
bun tools/build-canvas.mjs <folder>/project mods/<name> [more mods…]    # npx bun works too
```

and send everything in that `project` folder to the canvas at the same paths. It gives a Playground with a theme picker and drag handles holding those mods, plus Components, Foundations and Every size. After each change to a mod, run it again and send `project/kit/herdr-kit.js` alone. If the canvas already has a `canvas.json`, keep it and only add missing artboards. The original kit canvas is a reference: don't write to it unless asked.

## Checking

1. Look at screenshots of every changed panel at 60, 268, 368 and 640 px, in a dark and a light theme, with loading, empty and failed states.
2. On the person's computer: `herdr-app check <mod folder>` must pass, then `herdr-app shot out.png` and look at it. If you can't reach their computer, say these two are still to do.
3. Deliver the mod folders. `node tools/kit.mjs install <name>` puts one in Herdr and refuses to overwrite.
