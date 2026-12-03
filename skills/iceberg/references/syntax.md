# The .iceberg format

An `.iceberg` file is plain text in a Markdown-like format. A Markdown viewer shows it as a readable outline; the CLI turns it into an iceberg chart.

```markdown
# The Git Iceberg
> From the commands everyone types to the ones almost nobody has heard of

theme: night
footnote: Checked against the Git documentation

## Everyone knows | Day one
- git commit | Save a snapshot of the staged changes.
- git push | Send your commits to the remote.

## Power users | Rewriting and finding
- git reflog | Where HEAD has been; it brings back "lost" commits.
- git bisect | Binary search through history for the commit that broke things. | https://git-scm.com/docs/git-bisect

## The abyss | Plumbing and history
- The empty tree | A tree with no entries always has the hash 4b825dc6…,
  in every repository.
```

## Lines

| Line | Meaning |
| --- | --- |
| `# Title` | The title, drawn in the sky. |
| `> text` | The subtitle. Repeat the line for a second line. |
| `## Name \| description` | A tier. The description is optional and shows under the name in the left column. `###` works too. |
| `- Label \| explanation \| source` | An item in the current tier. `*`, `+`, `•`, `1.` and `1、` also start items. The full-width bar `｜` works like `\|`. |
| an indented line under an item | Continues that item's explanation. |
| `key: value` | A setting (see below). The full-width colon `：` works too. |
| `// comment`, `<!-- … -->`, code fences | Ignored. |

Anything else is skipped with a `syntax` warning.

## Items

- **Label:** the only text drawn on the iceberg. Keep it to a few words: about 30 Latin characters or 14 Chinese characters fit on one line at full size. Longer labels shrink a little or break onto two lines evenly (at a space, or between Chinese characters); `\n` forces a break. A label too long for two lines is cut off (`check` warns).
- **Explanation:** one or two sentences after the first `|`. The HTML page shows it in a panel when someone clicks the item, and `--explain` prints all of them under the iceberg, numbered. Items without one still render; `check` notes them.
- **Source:** optional, after the second `|`. A URL becomes a link in the HTML panel; anything else (a paper, a chapter, a book) is shown as text. `[title](https://…)` gives the link a readable title (`[李天飞《好冏的弼马温》](https://…)`), shown instead of the address. With `--explain` the source is printed after the explanation, kept on one line (in Chinese as （第3回）). `- [Label](https://…) | explanation` also works and puts the link in the source.
- **A `|` inside the text:** write `\|`, or put the text in backticks: `` - `git log | head` | Show the last commits `` keeps the pipe in the label. `check` warns when an item has more than two separators.
- `**bold**` and `` `code` `` markers around a whole label are removed.
- **Order:** within a tier, items fill rows left to right in the order you write them. A label that would sit on the iceberg's outline is moved along its row (with its neighbours) until it clears it.

## Tiers

The first tier is above the water; the rest go down one level each. `waterline: 2` puts the first two tiers above the water (for a big "everyone knows" layer). The water colour runs from the surface colour to the abyss across the tiers you have, so 4 tiers and 8 tiers both end in deep dark water.

## Settings

| Setting | Values | Default |
| --- | --- | --- |
| `theme` | `classic`, `night`, `paper` (also `light`, `dark`, `vintage` and a few other aliases: `iceberg themes` lists them) | `classic` |
| `footnote` | text drawn at the bottom left, for sources or a date | none |
| `waterline` | number of tiers above the water | `1` |
| `explain` | `on` prints every explanation under the iceberg, numbered | `off` |
| `levels` | `off` hides the "LEVEL n" tags | `on` |
| `width` | canvas width in px, 900 to 2400 (everything scales with it; `check` warns about other values) | `1280` |
| `credit` | `off` hides "made with iceberg-anything" | `on` |
| `lang` | `zh` or `en`: the language of the level tags, the credit and the HTML page; Chinese also puts the Chinese fonts first | from the text |
| `aspect` | `3:4`, `4:5`, `9:16`, `1:1` …: stretch the iceberg (not the `--explain` list) to this width:height, for social posts. An iceberg that already needs more height keeps it, with a note | natural height |

## Diagnostics

`check` prints one line per problem: `error` stops rendering, `warn` should be fixed, `note` is advice.

| Code | Level | Meaning |
| --- | --- | --- |
| `empty` | error | No tiers or no items. |
| `empty-tier` | warn | A tier has no items. |
| `tier-name` | warn | A `##` heading has no name, or items come before the first tier. |
| `duplicate` | warn | The same label appears twice. |
| `label` | warn | A label is too long and is cut off. |
| `long-label` | note | Labels long enough to shrink or break onto two lines. |
| `separator` | warn / note | An item has more than two `\|` separators, or its source reads like a sentence plus a link (a `\|` in the text probably split it). |
| `crowded` | warn | A tier has more than 22 items. |
| `tiers` | warn / note | More than 10 tiers, or fewer than 3. |
| `size` | warn | More than 160 items. |
| `small` | note | Fewer than 15 items. |
| `rows` | note | A tier needs more than 4 rows. |
| `notes` | note | Some or all items have no explanation. |
| `waterline` | warn | `waterline:` leaves nothing under the water. |
| `aspect` | note | The iceberg needs more height than `aspect:` allows, so it keeps its natural height. |
| `option`, `theme`, `syntax` | warn | Something in the file could not be read, or a setting's value cannot be used (unknown theme or language, `width` outside 900 to 2400, `waterline` that is not a number, an `aspect` that is not width:height). |

Diagnostics are printed in line order; the ones about the whole file come last. `check --json` prints the same diagnostics plus stats (tiers, items, rows per tier, size) for scripts; notes have `"level": "info"` there.
