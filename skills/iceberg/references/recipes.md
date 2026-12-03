# Recipes

How to build a good iceberg for different kinds of topics. The common rule: sort items by **how many people know them**, and make the bottom tiers surprising and true.

## Tier names

Name tiers after who knows the items, so the reader can place themselves:

- A tool or language: Everyone knows · Daily users · Power users · Contributors · Only the source code knows
- A field: Everyone has heard · Students learn · Practitioners know · Researchers argue about · Almost nobody
- A game, book or show: Everyone knows · Fans know · Superfans know · Speedrunners / scholars know · The abyss
- History or a company: In the headlines · In the history books · In the biographies · In the archives

Five tiers is the classic shape. Use six to eight for big topics; three or four make a small iceberg.

## Kinds of items

Mix kinds across the iceberg, and within a tier where it fits; an iceberg of only commands or only dates is dull. A tier can also be one kind on purpose: a tier of history ("How it used to be") or of lore is fine.

| Kind | Example (Git) |
| --- | --- |
| Feature or concept | `git rerere` |
| How it really works | Commits are snapshots, not diffs |
| History | The first commit's message |
| People and names | Why it is called Git |
| Famous bugs, outages, incidents | A well-documented incident with a post-mortem |
| Records and numbers | The biggest known repository |
| Oddities and easter eggs | The empty tree hash |

## What makes a good abyss

- **True and checkable.** The abyss is where readers go looking for mistakes. Every deep item gets an explanation and, if it is surprising, a source.
- **Surprising, not just technical.** "An obscure flag" is weaker than "a flag added for one customer in 2009 that still ships".
- **Explained.** A reader who clicks a deep item should come away knowing something. "It's complicated" is not an explanation.

## Things to leave out

- Rumours, conspiracy theories and creepypasta presented as fact. An item may be about a myth if its explanation says plainly that it is a myth ("The 10% of the brain myth | Not true: …").
- Anything about private people, and anything cruel or mocking about real people.
- Facts you could not verify. A smaller true iceberg beats a bigger shaky one.

## Sizes

- 30 to 70 items in total; 4 to 12 per tier. The top tier often has the most items, the abyss the fewest.
- Labels of a few words. An item that needs a long label is usually two items, or an item whose label should be its name and whose explanation holds the rest.
- `check` prints the rows per tier. 1 to 3 rows each keeps the bands even.

## Books, shows and other things with editions

Chapter numbers, episode numbers and even names differ between editions, translations and versions. Say which one you checked in `footnote:` ("Checked against the 1980 人民文学出版社 edition"), and cite chapters from that one. A claim that something never appears in the book needs a full-text search of that edition, not memory.

## Language

Write in the user's language. Chinese labels are about twice as wide per character as Latin letters: keep them under about 14 characters. The level tags, the credit and the HTML page follow the language of the text (`lang: zh|en` overrides it).

## Settings that help

- `theme: night` for anything dark or mysterious; `theme: paper` for history, books and print.
- `waterline: 2` when the "everyone knows" layer is large.
- `explain: on` (or `--explain`) when the picture will be shared as a single image: every explanation is printed under the iceberg, numbered.
- `footnote:` for the sources and the date the facts were checked.
- `aspect: 3:4` for 小红书 and other tall feeds (`4:5` for Instagram): the iceberg is stretched to that shape.
