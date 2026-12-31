# Style guide

Herdr's look is quiet, dense and native. Polish here means order, rhythm and restraint, not decoration.

## Rules

1. **Attention decides the order.** What needs a person comes first and gets the only toned card. Everything else is a row.
2. **Shape before color.** Waiting is a filled "!", working spins, done is a dot, idle is a ring. Use `ui.status()`; never a bare colored dot of your own.
3. **One solid button per panel.** `kind: "primary"` once. Everything else is secondary, ghost, or a row you can click.
4. **Status colors mean status.** `blocked`, `working` and `done` never decorate.
5. **Change shape, don't squash.** Read your own width with `on_size_change` and use `ui.tier`.
6. **Three levels of depth.** Chrome behind, ground for the panel, card for what's raised. Shadows only on things that float.
7. **Headings in sentence case**, no capitals, no letter spacing. A quiet label and a count.
8. **Motion only for "still going".** Use `.spin()` or `.loop()`, never a timer that redraws.
9. **Draw every state**: loading (`ui.skeleton`), empty and failed (`ui.empty`), one item, too many items, very long names.
10. **No hex values in a mod.** Everything comes from `theme()` or `ui.c`.

## Color

`theme()` gives a mod every color, derived from about 20 in the theme file. The kit adds `ui.c`:

| Role | From | For |
|---|---|---|
| `ui.c.ground` | `background` | The panel |
| `ui.c.card` | kit | A raised block |
| `ui.c.ink` / `muted` / `faint` | `foreground`, `muted`, `dim` | Titles / labels / details |
| `ui.c.line` / `line_strong` | `border`, `input` | Dividers / control borders |
| `ui.c.track` | kit | The empty part of a meter |
| `ui.tone(name)` | | `{ mark, fill, line, text }` |

Tones: `neutral`, `accent`, `blocked`, `working`, `done`, `good` (ansi2), `bad` (ansi1), `special` (ansi5). Bars and dots use `mark`; words use `text`; badge backgrounds use `fill`.

**Don't use `theme().dim` for words.** It measures 2.2 to 4.0:1 on the panel in the ten themes here. `ui.c.faint` is the same color, nudged until it reaches 4.5:1.

## Type

| Style | Size | For |
|---|---|---|
| figure | 22 mono, medium | One or two headline numbers |
| title | 13 (asks for semibold) | The panel's name |
| body | 13 | Rows, sentences |
| label | 11.5 | Headings, details, legends |
| micro | 10.5 (asks for medium) | Badges, keys |

**Don't rely on weight.** Herdr ships Geist in regular only and never fakes a bold, so `font_medium()` and `font_semibold()` look regular in Geist. On macOS that's true even if the full Geist family is installed, because Herdr picks its own copy first. Show importance with size, color and position. The kit still asks for the heavier weights, so they appear if someone adds static `Geist-Medium.ttf` and `Geist-SemiBold.ttf` files to `~/.config/herdr-app/fonts`. Don't ship them in a mod's `fonts/` folder: they'd change every panel in the window.

Geist for words. JetBrains Mono only for things people compare or copy: counts, ages, branches, paths, keys.

## Space, corners, heights

- Space: 2, 4, 6, 8, 12, 16, 24. Rows sit 8 from the panel edge and pad 8 more, so all text lines up at 16.
- Corners: tag 4, control 6, row 7, card 10. Inner corners are always tighter than outer ones.
- Heights: control 26, section 28, row 30, header 40, two-line row 46.

## Widths

| Tier | Width | What changes |
|---|---|---|
| `rail` | under 160 | Icon and status only, names in tooltips. This is Herdr's folded sidebar (44, or 76 on macOS). |
| `narrow` | 160 to 299 | One-line rows, no legends, buttons share the width |
| `regular` | 300 to 519 | Two-line rows |
| `wide` | 520 and up | Cards side by side |

## Words

Say what the person has to do ("Needs you", "Ready to merge"), not the system's state ("BLOCKED", "APPROVED"). Buttons say what happens: "Commit", "Open worktree". Errors say what went wrong and offer the way out.
