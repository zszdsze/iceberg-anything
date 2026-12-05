<p align="center">
  <a href="examples/llm.svg">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/llm-night.webp">
      <img src="examples/llm.webp" alt="The LLM Iceberg: 44 items in six tiers, from ChatGPT, hallucinations and the strawberry question above the water, down through RAG, LoRA, RLHF, scaling laws and the reversal curse, to SolidGoldMagikarp, Golden Gate Claude and alignment faking in the abyss.">
    </picture>
  </a>
</p>

<h3 align="center">Turn anything into an iceberg chart.</h3>

<p align="center">
An agent skill for <b>Claude Code</b>, <b>Codex</b>, <b>Cursor</b>, <b>Gemini CLI</b>, <b>OpenCode</b> and any agent that reads Agent Skills.<br>
Your agent digs up what there is to know about any topic and sorts it from what everyone knows to what almost nobody does. Every item explains itself.
</p>

<p align="center">
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skill-iceberg-0B2540?style=flat-square" alt="Agent Skill"></a>
  <a href="#install"><img src="https://img.shields.io/badge/Claude_Code-plugin-D97757?style=flat-square" alt="Claude Code plugin"></a>
  <img src="https://img.shields.io/badge/dependencies-0-0B2540?style=flat-square" alt="Zero dependencies">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0B2540?style=flat-square" alt="MIT license"></a>
  <a href="https://github.com/zszdsze/iceberg-anything/actions/workflows/ci.yml"><img src="https://github.com/zszdsze/iceberg-anything/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

<p align="center">
  <a href="https://zszdsze.github.io/iceberg-anything/"><b>Live playground</b></a> ·
  <a href="#gallery">Gallery</a> ·
  <a href="#install">Install</a> ·
  <a href="#what-can-you-iceberg">Ideas</a> ·
  <a href="#the-iceberg-format">Format</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

---

Ask your agent for the iceberg of anything: a language, a tool, a field, a game, a book, a company, your own codebase. It researches the topic, collects the 30 to 70 things worth knowing, sorts them by **how many people know each one**, and writes a short explanation for every item, with a source for anything surprising. The bundled renderer draws the classic meme as a poster: the tip above the waterline, water that darkens tier by tier, the body of the iceberg showing through. Open the HTML page and click any item to read what it is.

<p align="center">
  <img src="assets/demo.gif" width="760" alt="Animation: a .iceberg text file is typed line by line (The Python Iceberg: print and pip on top, then list comprehensions and f-strings, decorators and the GIL, and import this, import antigravity and from __future__ import braces in the abyss) while the iceberg below grows one tier deeper with every heading.">
  <br><sub>The agent writes a few lines of text. iceberg-anything draws the iceberg.</sub>
</p>

```text
/iceberg the Python iceberg, with sources for the deep stuff
```

The iceberg at the top is [`examples/llm.iceberg`](examples/llm.iceberg): every one of its 44 items carries an explanation and the paper it comes from. Click it for the SVG, or open it in the [playground](https://zszdsze.github.io/iceberg-anything/) and click through. In dark mode you are looking at the `night` theme.

## Quick start

```bash
npx skills add zszdsze/iceberg-anything
```

Then, in Claude Code (or `$iceberg` in Codex):

```text
/iceberg the Git iceberg
/iceberg everything there is to know about this repo, from the README to the deepest hack
/iceberg 西游记冷知识，深层的要注明第几回
```

No API keys, no `npm install`. The renderer is one zero-dependency JavaScript file that runs on Node 18+ (and in the browser).

## Gallery

<table>
  <tr>
    <td><a href="examples/claude-code.svg"><img src="examples/claude-code.webp" alt="The Claude Code Iceberg."></a></td>
  </tr>
  <tr>
    <td><sub><b>Your tools.</b> The Claude Code Iceberg, checked against the CLI help and the docs. <a href="examples/claude-code.iceberg">source</a></sub></td>
  </tr>
  <tr>
    <td><a href="examples/llm-explained.webp"><img src="assets/llm-explained-preview.webp" alt="The LLM Iceberg with --explain: the iceberg on top and every item's explanation printed underneath in two numbered columns."></a></td>
  </tr>
  <tr>
    <td><sub><b>Explained.</b> With <code>--explain</code>, every item gets a number and its explanation and source are printed under the iceberg, so one image carries the whole story. <a href="examples/llm-explained.webp">full poster</a></sub></td>
  </tr>
  <tr>
    <td><a href="examples/xiyouji.svg"><img src="examples/xiyouji.webp" alt="西游记冷知识冰山: deep cuts from Journey to the West, in Chinese."></a></td>
  </tr>
  <tr>
    <td><sub><b>Any language, any story.</b> 西游记冷知识冰山: Journey to the West, from what everyone knows to details only careful readers of the novel notice, each with its chapter. <a href="examples/xiyouji.iceberg">source</a></sub></td>
  </tr>
</table>

Every iceberg is also an interactive page: click an item to read its explanation and source, step through with the arrow keys, download PNG or SVG. The page also lists every explanation under the poster, so it reads on a phone. Try them in the [playground](https://zszdsze.github.io/iceberg-anything/).

## What can you iceberg?

Anything where some things are common knowledge and others are deep cuts:

| Iceberg | Near the surface | In the abyss | Try |
| --- | --- | --- | --- |
| A language | the syntax everyone uses | interpreter internals, easter eggs, history | `/iceberg the Python iceberg` |
| A tool | everyday commands | rare flags, internals, the first commit | `/iceberg the Git iceberg` |
| Your codebase | what the README says | the hacks only the commit history explains | `/iceberg this repo, from the README to the deepest hack` |
| A field | the buzzwords | the papers only researchers read | `/iceberg the LLM iceberg` |
| A game | the main quest | speedrun tricks, cut content | `/iceberg the Minecraft iceberg` |
| A book or a show | the plot | details in the original text | `/iceberg 西游记冷知识` |
| A company | the launches | the founding stories, the incidents | `/iceberg the history of Nintendo` |
| Onboarding | what every new hire learns | the tribal knowledge | `/iceberg what new engineers should know about our infra` |

## Install

**Claude Code (plugin)**

```bash
claude plugin marketplace add zszdsze/iceberg-anything
claude plugin install iceberg@iceberg-anything
```

**Any agent (Claude Code, Codex, Cursor, Gemini CLI, OpenCode, …) with the skills CLI**

```bash
npx skills add zszdsze/iceberg-anything
```

**Let your agent install it.** Paste this into any coding agent:

> Install the iceberg skill: read https://raw.githubusercontent.com/zszdsze/iceberg-anything/main/INSTALL.md and follow it.

**By hand.** Copy [`skills/iceberg`](skills/iceberg) into your agent's skills folder, for example `~/.claude/skills/iceberg` for Claude Code or `~/.agents/skills/iceberg` for Codex.

**Just the renderer**, no agent:

```bash
npx github:zszdsze/iceberg-anything render topic.iceberg --png
```

PNG export drives a local Chrome, Edge, Brave or Chromium in headless mode. Without one you still get the SVG and the interactive HTML (which has its own PNG button).

## The .iceberg format

An iceberg is a short Markdown-like file. Tiers are `##` headings from the surface down; items are list items.

```markdown
# The Python Iceberg
> From print() to the easter eggs

theme: classic
footnote: Checked against docs.python.org

## Everyone knows | The surface
- print("Hello, world!") | The first line most people write.
- Indentation matters | Blocks are marked by indentation, not braces.

## Power users | Deeper
- Decorators | Functions that wrap other functions.
- The GIL | In CPython, one thread runs Python bytecode at a time. | https://docs.python.org/3/glossary.html#term-global-interpreter-lock

## The abyss | Almost nobody
- import antigravity | Opens xkcd comic 353 in your browser.
- from __future__ import braces | SyntaxError: not a chance
```

- `- Label | explanation | source`. Only the label is drawn on the iceberg; the explanation appears when someone clicks the item, and under the iceberg with `--explain`. A URL source becomes a link. An indented line under an item continues its explanation. Write `\|` (or use backticks) for a `|` that is part of the text.
- `## Who knows these | description`. The first tier sits above the water (`waterline: 2` puts two there); each tier after it is one level deeper and one shade darker.
- `theme:` (`classic`, `night`, `paper`), `footnote:`, `explain: on`, `aspect: 3:4` (a tall image for social feeds), `levels: off`, `width: 1600`, `lang: zh`, `credit: off`.

Full reference: [skills/iceberg/references/syntax.md](skills/iceberg/references/syntax.md). Recipes for different kinds of icebergs: [recipes.md](skills/iceberg/references/recipes.md).

## CLI

```text
iceberg render <file.iceberg> [-o out.svg|out.html|out.png] [--theme NAME] [--png] [--explain] [--aspect 3:4] [--scale N] [--open]
iceberg check  <file.iceberg> [--json] [--strict]
iceberg png    <file.iceberg> [-o out.png] [--scale N] [--theme NAME] [--explain] [--aspect 3:4]
iceberg new    <ai|git> [--lang zh] [-o file.iceberg]
iceberg themes
```

`iceberg check` is the agent's feedback loop. It reports duplicate items, labels that would be cut off, empty or overcrowded tiers and items without explanations, each with the fix:

```text
warn  python.iceberg:12 "Decorators" appears twice (lines 11 and 12). Keep the one in the tier where most people would find it. [duplicate]
ok · 0 error(s), 1 warning(s), 0 note(s) · 38 items in 6 tiers (1 above the water), rows per tier 2 2 2 2 2 1
```

## How it works

1. **Parse.** The `.iceberg` file becomes tiers and items, each with its explanation and source.
2. **Fit the labels.** A label that is a little too long shrinks a touch; a long one breaks onto two lines at the most even point (at a space, or between Chinese characters). Anything still too long is cut off, and `check` says so.
3. **Fill the bands.** Each tier becomes a band. Items fill it in balanced rows, in your order, spread across the width with a slight stagger so they look scattered rather than tabulated. Each band is as tall as its rows.
4. **Colour the water.** The first tier sits in the sky; every tier below the waterline is a band of water, from the surface colour down to the abyss, spread so even a small iceberg ends in deep water. Text turns light where the water turns dark.
5. **Draw the iceberg.** A faceted tip with a shaded face, and a body under the surface that is wider than the tip, jagged at the edges, tapering into the deep. The shape is seeded by the title and the tier names, so the same file always gives the same picture.
6. **Clear the outline.** A label that would sit on the iceberg's edge is moved along its row: a small search over each row finds the positions closest to the planned ones where no label touches the outline, moving neighbours together rather than bunching them up. Labels on the white tip get dark text, even under a night sky.
7. **Explain.** The HTML page shows an item's explanation and source when you click it, and lists them all under the poster. `--explain` numbers the items and prints every explanation and source under the iceberg in two columns, without moving anything on the iceberg.
8. **Lint and look.** `check` turns problems into plain-language fixes; the skill tells the agent to verify every fact, render a PNG, look at it and iterate.

## What it runs

Everything stays on your machine. The skill runs the readable, unminified, zero-dependency scripts in [`skills/iceberg/scripts`](skills/iceberg/scripts) with your local Node.js:

- `iceberg.mjs` (the CLI) reads the `.iceberg` file you name and writes `.svg`, `.html` and `.png` next to it, or where `-o` says.
- `png.mjs` makes PNGs by starting your installed Chrome, Edge, Brave or Chromium in headless mode with a throwaway profile in a temp folder, screenshotting a local page, then deleting the folder. Set `ICEBERG_CHROME` to pick the browser.
- `--open` asks your operating system to open the result.

Nothing is downloaded, uploaded or sent anywhere, and the generated HTML page makes no network requests. Source links in explanations open only when you click them.

## FAQ

**Will the agent make things up?** The skill tells it to verify every item, to check the deep tiers hardest, to cite a source for anything surprising and to leave out what it cannot verify. Agents still make mistakes, so read the explanations before you publish an iceberg; that is what they are for.

**Does it include conspiracy theories, like many iceberg memes?** Not as facts. An item about a myth has to say it is a myth, and the skill leaves out rumours and anything about private people.

**How big can an iceberg be?** From a handful of items to about 150. It reads best with 30 to 70 in 5 to 8 tiers. Each band grows to fit its items.

**Can I edit the result?** Yes. The SVG is plain and clean (Figma, Illustrator, Inkscape and Keynote all open it), and the original `.iceberg` source is embedded inside it.

**Which fonts?** System fonts (Helvetica Neue, Arial, PingFang SC, Microsoft YaHei, Noto Sans CJK), with a serif title in the `paper` theme. Chinese, Japanese and Korean text works.

## Also by zszdsze

The whole series, with a gallery of every example, is at **[zszdsze.github.io](https://zszdsze.github.io/)**.

<table>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/metro-anything"><img src="https://raw.githubusercontent.com/zszdsze/metro-anything/main/examples/ai-history.png" alt="The AI Metro, a subway map of the history of AI drawn with metro-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/metro-anything">metro-anything</a></b>: turn anything into a subway map. Learning paths, codebases, roadmaps, histories and stories drawn as transit maps.</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/periodic-anything"><img src="https://raw.githubusercontent.com/zszdsze/periodic-anything/main/examples/ai-agents.png" alt="The Periodic Table of AI Agents, drawn with periodic-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/periodic-anything">periodic-anything</a></b>: turn anything into a periodic table. The building blocks of any topic as a classic periodic-table poster.</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/tierlist-anything"><img src="https://raw.githubusercontent.com/zszdsze/tierlist-anything/main/examples/claude-code.webp" alt="The Claude Code Features Tier List, made with tierlist-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/tierlist-anything">tierlist-anything</a></b>: turn anything into a tier list. Ranked from S to D with a reason for every pick, on a page where readers drag the tiles to re-rank and share their own order.</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/alignment-chart-anything"><img src="https://raw.githubusercontent.com/zszdsze/alignment-chart-anything/main/examples/ai-alignment.webp" alt="The AI Alignment Alignment Chart, drawn with alignment-chart-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/alignment-chart-anything">alignment-chart-anything</a></b>: turn anything into an alignment chart. Lawful Good to Chaotic Evil, or any two axes, with a reason and a source in every cell, on a page where readers swap the cells to argue back.</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/tech-radar-anything"><img src="https://raw.githubusercontent.com/zszdsze/tech-radar-anything/main/examples/ai-coding.webp" alt="The AI Coding Radar, drawn with tech-radar-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/tech-radar-anything">tech-radar-anything</a></b>: turn anything into a tech radar. Adopt, Trial, Assess and Hold, with a reason and a source for every blip, on a page where readers drag blips to another ring to disagree and share their own radar.</td>
  </tr>
</table>

## Contributing

Issues and pull requests are welcome, especially new example icebergs (with sources), themes and layout improvements. Run `npm test` and `npm run check` before sending a change, and `npm run examples` to re-render the gallery.

If iceberg-anything made something you like, a star helps other people find it.

## License

[MIT](LICENSE) © zszdsze
