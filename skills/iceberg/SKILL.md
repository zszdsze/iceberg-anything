---
name: iceberg
description: Turn anything into an iceberg chart. Sorts what there is to know about a topic (a programming language, a tool, a field of science, a game, a book, a fandom, a company, a historical event) from what everyone knows down to what almost nobody does, and draws the classic iceberg meme as a poster (SVG, interactive HTML where every item explains itself on click, and PNG) with a bundled zero-dependency renderer. Use when the user asks for an iceberg or iceberg chart (冰山图, 冷知识冰山), the deep lore or obscure facts of a topic, levels of knowledge from beginner to expert, or a fun overview of what people don't know about something.
license: MIT
metadata:
  author: zszdsze
  homepage: https://github.com/zszdsze/iceberg-anything
  version: 0.1.0
---

# Iceberg: turn anything into an iceberg chart

You draw an iceberg chart of whatever the user cares about: the meme format with what everyone knows on the tip above the water and what almost nobody knows at the bottom of the sea.

- An **item** is one thing to know: a command, a concept, a fact, an event, a person, a piece of lore. It gets a short label and a one- or two-sentence explanation.
- A **tier** is a depth, named after who knows its items ("Everyone knows", "Daily users", "Only the source code knows"). Tiers go from the surface down.

You write a short `.iceberg` file in a Markdown-like format, and the bundled CLI does the rest: the sky, the tip, water that darkens tier by tier, the body of the iceberg under the surface, every label fitted and placed, and export to SVG, interactive HTML (click any item to read its explanation) and PNG. Never hand-write SVG.

## Run the CLI

The CLI is `scripts/iceberg.mjs` in the folder that contains this SKILL.md. It needs Node 18+ and nothing else. Keep the quotes: skill folders often have spaces in their path.

```bash
I="<this-skill-folder>/scripts/iceberg.mjs"
node "$I" new ai > topic.iceberg        # starter: ai | git   (add --lang zh)
node "$I" check topic.iceberg           # lint; fix every error and warn
node "$I" render topic.iceberg --png    # writes topic.svg, topic.html and topic.png
node "$I" render topic.iceberg --explain -o explained.png   # every explanation printed under the iceberg
node "$I" render topic.iceberg --theme night -o night.png   # classic | night | paper
node "$I" render topic.iceberg --aspect 3:4 -o post.png     # a tall image for social feeds
```

PNG export uses a local Chrome, Edge, Brave or Chromium in headless mode. If none is installed, deliver the SVG and HTML; the HTML page has a PNG button.

## Workflow

1. **Gather the facts.** Read the docs, code or sources the iceberg is about. Obscure does not mean unverified: every item must be true and every explanation accurate. The bottom tiers are where readers look for mistakes, so check those hardest. Leave out what you cannot verify.
2. **Collect items.** Aim for 30 to 70. Mix kinds: features or concepts, history, people, famous bugs, records, oddities, trivia. One idea per item, no duplicates under two names.
3. **Sort by how many people know each item, not by how hard it is.** Use 5 to 8 tiers. The top tier is what anyone who has heard of the topic knows; each tier down is known by fewer people; the last tier is the abyss: true things almost nobody has heard of. Name each tier after who knows it.
4. **Balance the tiers.** 4 to 12 items per tier; the abyss can be smaller. The deepest tiers should be the most surprising, not just the most technical.
5. **Write labels and explanations.** A label is a few words (under about 30 characters, or 14 Chinese characters). After `|`, one or two sentences: what it is and why it is interesting. For anything surprising, add a source after a second `|` (a URL, a paper, a chapter): the HTML page links it. A `|` that is part of the text (a shell pipe) must be written `\|` or sit inside backticks.
6. **Check.** Run `check` and fix every `error` and `warn`; each message says how. Notes are advice.
7. **Render and look.** Run `render topic.iceberg --png` and look at the PNG if you can view images. Check that labels are not squeezed and each tier reads clearly. `check` prints the rows per tier: 1 to 3 rows each keeps the bands even.
8. **Deliver.** Give the paths to `topic.html` (interactive: click an item to read its explanation, arrow keys step through them, download PNG or SVG), `topic.svg` and `topic.png`, plus one or two sentences on what the iceberg shows. Mention `--explain` (a poster with every explanation printed underneath) and the other themes.

## The .iceberg format

```markdown
# The Something Iceberg
> Subtitle (optional; repeat the line for a second line)

// Lines starting with // are comments. Settings go anywhere outside an item.
theme: classic
footnote: Sources: …

## Everyone knows | The surface
- First item | One sentence saying what it is.
- Second item | Why it matters. | https://example.com/source

## Almost nobody | The abyss
- A deep cut | The surprising true story,
  continued on an indented line.
```

This block is itself a valid iceberg.

- **Tiers** are `##` headings: `## Who knows these | short description`. The first tier sits above the water (`waterline: 2` puts two tiers there); every tier after it is one level deeper.
- **Items** are list items: `- Label | explanation | source`. Only the label is drawn on the iceberg; the explanation appears when someone clicks the item on the HTML page, and under the iceberg with `--explain`. An indented line under an item continues its explanation. `\n` in a label breaks it where you want; long labels break by themselves.
- **Settings:** `theme:` (classic, night, paper), `footnote:`, `waterline:` (tiers above the water, default 1), `explain: on` (same as `--explain`), `aspect: 3:4` (stretch to a shape for social posts), `levels: off` (hide the "LEVEL n" tags), `width: 1600` (wider canvas), `credit: off`, `lang: zh|en`.
- **Chinese:** full-width `｜` and `：` work like `|` and `:`. A source can be a titled link: `[李天飞《好冏的弼马温》](https://…)`.

The full reference is in [references/syntax.md](references/syntax.md); recipes for different kinds of icebergs are in [references/recipes.md](references/recipes.md).

## How the layout works

- The sky holds the title and the tiers above the water; the tip of the iceberg rises behind them. Each tier below the waterline is a band of water, darker the deeper it is, and the body of the iceberg shows through all of them.
- Items fill each band in balanced rows, in the order you list them, spread across the width with a little stagger. Each band is as tall as its rows need, so a tier of 14 items is taller than a tier of 5.
- Tier names and descriptions sit in a column on the left, with a "LEVEL n" tag.
- A label that would sit on the iceberg's outline is moved along its row, with its neighbours, until it clears it. Labels on the white tip get dark text even in the `night` theme.
- The HTML page lists every explanation under the poster as well, so it reads on a phone. `--explain` prints them into the picture instead, numbered, with their sources, without moving anything on the iceberg.
- The shape of the iceberg is seeded by the title and the tier names, so the same file always gives the same picture.

## Quality bar

- `check` reports zero errors and zero warnings.
- Every item is true; every explanation is accurate; surprising claims have a source.
- Tiers are ordered by how many people know their items, and the abyss makes someone who knows the topic say "I didn't know that".
- No rumours presented as fact, nothing about private people, nothing cruel. An item about a myth says it is a myth.
