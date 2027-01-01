# Herdr design kit

A component library, style guide and browser preview for [Herdr](https://github.com/herdrdev/herdr-app) mods.

The kit's components are ordinary mod code. The preview implements the parts of `gpui-kit`, `gpui-base` and `herdr` that Herdr's panels use, drawn as HTML, so **the file you prototype in the browser is the file you put in Herdr**. Nothing gets translated.

**[See it live](https://sibhod.com/herdr-ui-design-skill/)**

[![Three Herdr panels in the design kit](site/preview.png)](https://sibhod.com/herdr-ui-design-skill/)

## Add it to Claude

In Claude Code:

```
/plugin install herdr-ui --marketplace sibhod/herdr-ui-design-skill
```

In Claude on the web or desktop: open [claude.ai/customize/plugins](https://claude.ai/customize/plugins), choose **Add → Add marketplace → Add from a repository**, enter `sibhod/herdr-ui-design-skill`, and turn on `herdr-ui`.

Then ask for something like "use herdr-ui to restyle this Herdr panel".

## Try it

Needs Node 20 or newer. No install step.

```sh
node preview/server.mjs            # http://localhost:4400
```

It shows the kit's panels and every mod in `~/.config/herdr-app/mods`. Pick a theme, drag the edges to resize, or switch to **All sizes** or **All themes**. Saving a file reloads the page. Your own `themes/*.json` appear in the picker.

```sh
node tools/kit.mjs new my-panel    # a starter mod in mods/my-panel
node tools/kit.mjs install my-panel  # copies it to ~/.config/herdr-app/mods, never over an existing one
herdr-app check ~/.config/herdr-app/mods/my-panel
node tools/kit.mjs sync            # after editing kit/kit.js: copies it into the mods here
```

## What's here

| | |
|---|---|
| `kit/kit.js` | The components. Each mod carries its own copy, because a mod can only import its own files. |
| `STYLE.md` | The style guide. Read it before designing. |
| `mods/` | `agent-deck`, `pull-requests` (needs `gh`), `repo-pulse` (needs `git`), and `kit-gallery` with every component. |
| `herdr-themes/` | Herdr's two shipped theme files, and four more. Copy any of them to `~/.config/herdr-app/themes`. |
| `preview/`, `runtime/` | The browser preview. |
| `SKILL.md` | Teaches Claude this workflow when the folder is added as a skill. |
| `site/` | The live showcase page. `node tools/build-site.mjs` builds it into `_site`. |
| `canvas/` | Artboards for the version that runs on a Claude Design canvas. |

## Sample data

The preview has no terminals or git, so `preview/fixtures.js` answers instead. Give a mod its own data in `mods/<name>/preview.js`:

```js
export default {
  exec: { "gh issue list": JSON.stringify([{ number: 1, title: "Example" }]) },
};
```

Keys match the start of the command line. Commands with no match fail the way a missing program would, and the bar at the bottom says which one it was. Links a mod opens show up there too. Herdr ignores this file.

## What the preview can't tell you

- It draws with a browser, not GPUI. Text can differ by a pixel, and shadows are close rather than equal.
- `Editor` shows plain text, long lists stop at 600 rows, and overlays and terminals aren't drawn. Real API it doesn't draw warns in the console; an unknown method throws, as in Herdr.
- `TextView.markdown` shows tables as source, images as their alt text and HTML tags as text. `TextView.html` shows only its text.
- Finish in the app: `herdr-app check <mod>`, then `herdr-app shot`.

After a Herdr update, refresh the list of known API names with `node tools/api-names.mjs ~/.config/herdr-app`.

## The canvas version

`bun tools/build-canvas.mjs <folder>/project mods/my-panel` builds a canvas with your own panels in the Playground. With no mod named, it holds the samples. Claude sends the result to a canvas for you.

## Contributing

Open pull requests against `development`, not `master`. They're squashed when merged and need an owner's approval. `master` is what people install: it only changes by merging `development`, and releases are tagged there (`v0.1.0`).

To release, set the new `version` in `.claude-plugin/plugin.json`, merge `development` into `master`, and tag `master` with the same number. People who installed the plugin only get an update when that version changes.

The branch and tag rules are the files in `.github/rulesets`. To change one, edit its file in a pull request, and once that's merged an admin runs `node .github/rulesets/sync.mjs --apply`. A weekly check fails if GitHub and the files disagree.

## Credits

The theme colors and derivation are ported from herdr-app (Apache-2.0), as are the icons it ships (Lucide, ISC; agent icons, see `assets/icons`). Geist and JetBrains Mono are under the OFL. The Tokyo Night, Catppuccin and Gruvbox files use those projects' published terminal palettes.

## License

[Apache 2.0](LICENSE). Bundled fonts and icons keep their own licenses, listed under Credits.
