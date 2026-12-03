import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parse, compile, renderHTML, docLang, textWidth, splitBars, THEMES } from '../skills/iceberg/scripts/iceberg-core.mjs';
import { TEMPLATES } from '../skills/iceberg/scripts/templates.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CLI = path.join(root, 'skills/iceberg/scripts/iceberg.mjs');

const make = (sizes, opts = '') => opts + sizes.map((n, t) => `## Tier ${t + 1} | who knows\n` + Array.from({ length: n }, (_, i) => `- Item ${t}.${i} | Explanation ${t}.${i}.`).join('\n')).join('\n');
const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

test('parses the title, tiers, items, explanations, sources and settings', () => {
  const doc = parse([
    '# The Git Iceberg', '> line one', '> line two', 'theme: night', '// a comment',
    '## Everyone knows | Day one',
    '- git commit | Save a snapshot.',
    '- [git bisect](https://git-scm.com/docs/git-bisect) | Binary search.',
    '- **Detached HEAD** | Points at a commit,', '  not a branch. | Pro Git, ch. 7',
    '## The abyss',
    '- The empty tree | Always 4b825dc6…', '<!-- hidden', '- not an item', '-->', '```', '- nor this', '```',
  ].join('\n'));
  assert.equal(doc.title, 'The Git Iceberg');
  assert.equal(doc.subtitle, 'line one\nline two');
  assert.equal(doc.options.theme, 'night');
  assert.deepEqual(doc.tiers.map((t) => [t.name, t.desc, t.items.length]), [['Everyone knows', 'Day one', 3], ['The abyss', '', 1]]);
  const [a, b, c] = doc.items;
  assert.deepEqual([a.label, a.note, a.source], ['git commit', 'Save a snapshot.', '']);
  assert.deepEqual([b.label, b.source], ['git bisect', 'https://git-scm.com/docs/git-bisect']);
  assert.equal(c.label, 'Detached HEAD');
  assert.equal(c.note, 'Points at a commit, not a branch. | Pro Git, ch. 7', 'an indented line continues the explanation');
  assert.equal(doc.items.length, 4);
});

test('diagnostics say what is wrong and how to fix it', () => {
  const codes = (src) => parse(src).diagnostics.map((d) => `${d.level}:${d.code}`);
  assert.deepEqual(codes('# Nothing'), ['error:empty']);
  assert.deepEqual(codes('## A\n## B'), ['error:empty']);
  assert.ok(codes('## A\n- x | y\n## B\n').includes('warn:empty-tier'));
  assert.ok(codes('- x | y\n## B\n- z | w').includes('warn:tier-name'));
  assert.ok(codes('## A\n- Same | y\n- same | z').includes('warn:duplicate'));
  const opt = parse('colour: red\n## A\n- x | y').diagnostics.find((d) => d.code === 'option');
  assert.match(opt.message, /theme, footnote, waterline/);
  assert.ok(codes('theme: neon\n## A\n- x | y').includes('warn:theme'));
  assert.ok(codes('## A\n- x | y\nloose words here').includes('warn:syntax'));
  assert.ok(codes(make([23, 5, 5])).includes('warn:crowded'));
  assert.ok(codes(make(Array(11).fill(2))).includes('warn:tiers'));
  const notes = parse('## A\n- x | has one\n- y\n- z').diagnostics.find((d) => d.code === 'notes');
  assert.match(notes.message, /2 of 3 items have no explanation \("y", "z"\)/);
});

test('the layout stacks the tiers, darkens the water and keeps the tip above the waterline', () => {
  const res = compile(make([6, 7, 8, 7, 6, 5]));
  assert.ok(res.ok);
  const { bands, waterY, berg, H } = res.scene;
  for (let i = 1; i < bands.length; i++) assert.ok(Math.abs(bands[i].y - (bands[i - 1].y + bands[i - 1].h)) < 0.01, 'bands touch');
  assert.equal(bands[0].y + bands[0].h, waterY);
  const water = bands.filter((b) => !b.above).map((b) => lum(b.color));
  for (let i = 1; i < water.length; i++) assert.ok(water[i] < water[i - 1], 'each tier is darker than the one above');
  assert.ok(berg.tip.every(([, y]) => y <= waterY + 0.01), 'tip above the water');
  assert.ok(berg.body.every(([, y]) => y >= waterY - 0.01 && y <= H), 'body below the water');
  assert.ok(Math.min(...berg.tip.map(([, y]) => y)) > res.scene.headBottom - 40, 'tip does not run into the title');
  // an iceberg that is all tip still floats in some sea
  const one = compile('# One\n## Only tier\n- a | x\n- b | y');
  assert.ok(one.scene.waterY < one.scene.H - 50);
  assert.ok(one.scene.berg.body.every(([, y]) => y >= one.scene.waterY - 0.01 && y <= one.scene.H), 'body under the water');
  assert.deepEqual(one.stats.rows, [1]);
});

test('labels stay inside their band and the page, and never overlap', () => {
  const src = make([9, 12, 10, 8, 6]).replace('Item 1.3', 'A much longer label that needs two lines to fit');
  const res = compile(src);
  const { placed, W, FS, LH } = res.scene;
  const box = (p) => ({ x0: p.x, x1: p.x + p.w, y0: p.y - FS, y1: p.y + (p.lines.length - 1) * LH + FS * 0.3 });
  for (const p of placed) {
    const b = box(p);
    assert.ok(b.x0 >= res.scene.areaX0 - 1 && b.x1 <= W - res.scene.M + 1, `${p.it.label} inside the item area`);
    assert.ok(b.y0 >= p.band.y && b.y1 <= p.band.y + p.band.h, `${p.it.label} inside its band`);
  }
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const a = box(placed[i]), b = box(placed[j]);
      const overlap = a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
      assert.ok(!overlap, `"${placed[i].it.label}" overlaps "${placed[j].it.label}"`);
    }
  }
});

test('long labels shrink a little or break evenly; very long ones are reported', () => {
  const res = compile('## A\n- The information manager from hell, really | x\n- 一个非常非常长的中文标签需要折成两行显示 | y\n- Short | z\n');
  const lines = (label) => res.scene.placed.find((p) => p.it.label === label).lines;
  const en = lines('The information manager from hell, really');
  assert.equal(en.length, 2);
  assert.ok(en.every((l) => l.split(' ').length >= 2), `no lone word: ${en.join(' / ')}`);
  const [w0, w1] = en.map((l) => textWidth(l, 19, true));
  assert.ok(Math.max(w0, w1) < 0.66 * (w0 + w1), `balanced: ${en.join(' / ')}`);
  assert.equal(lines('一个非常非常长的中文标签需要折成两行显示').length, 2);
  assert.deepEqual(lines('Short'), ['Short']);
  assert.ok(!res.diagnostics.some((d) => d.code === 'label'));
  const cut = compile(`## A\n- ${'Supercalifragilisticexpialidocious '.repeat(4)}| x\n`);
  assert.ok(cut.diagnostics.some((d) => d.code === 'label' && d.level === 'warn'));
  // one note names the long labels, so the agent can shorten them
  const note = res.diagnostics.filter((d) => d.code === 'long-label');
  assert.equal(note.length, 1);
  assert.match(note[0].message, /^2 labels are long enough/);
  assert.equal(note[0].level, 'info');
});

test('a bar inside the text is written \\| or kept in backticks; stray bars are reported', () => {
  assert.deepEqual(splitBars('a \\| b | c'), ['a | b ', ' c']);
  assert.deepEqual(splitBars('`x | y` | z'), ['`x | y` ', ' z']);
  assert.deepEqual(splitBars('an odd ` tick | z'), ['an odd ` tick ', ' z'], 'an unpaired backtick protects nothing');
  const doc = parse([
    '## T',
    '- claude -p "x" \\| jq .result | Pipe the answer into jq.',
    '- `git log | head` | The last commits | https://git-scm.com',
    '- a | b | c | d',
    '- claude -p "x" | jq .result | Pipe the answer into jq to read it https://example.com/docs',
  ].join('\n'));
  assert.deepEqual(doc.items.map((it) => it.label), ['claude -p "x" | jq .result', 'git log | head', 'a', 'claude -p "x"']);
  assert.equal(doc.items[0].note, 'Pipe the answer into jq.');
  assert.equal(doc.items[1].source, 'https://git-scm.com');
  const sep = doc.diagnostics.filter((d) => d.code === 'separator');
  assert.deepEqual(sep.map((d) => [d.level, d.line]), [['warn', 4], ['info', 5]]);
  assert.match(sep[0].message, /Write \\\| for a "\|"/);
});

test('Chinese input: full-width bars and colons, 1、 lists, titled source links', () => {
  const doc = parse('# 测试\ntheme：paper\n## 人人都知道｜水面\n- 标签｜解释｜第1回\n1、第二条｜解释二\n- 第三条 | 解释三 | [李天飞《好冏的弼马温》](https://www.aisixiang.com/data/97861.html)');
  assert.equal(doc.options.theme, 'paper');
  assert.deepEqual([doc.tiers[0].name, doc.tiers[0].desc], ['人人都知道', '水面']);
  assert.deepEqual(doc.items.map((it) => [it.label, it.note, it.source]), [['标签', '解释', '第1回'], ['第二条', '解释二', ''], ['第三条', '解释三', 'https://www.aisixiang.com/data/97861.html']]);
  assert.equal(doc.items[2].sourceTitle, '李天飞《好冏的弼马温》');
  assert.ok(!doc.diagnostics.some((d) => d.level === 'warn'));
  // the page and the explained poster show the title, in Chinese punctuation
  const res = compile('## 甲\n- 甲一 | 解释 | [文章标题](https://example.com/a)\n- 甲二 | 解释 | 第7回', { explain: 'on' });
  assert.ok(res.svg.includes('（文章标题）') && res.svg.includes('（第7回）'));
  assert.match(res.svg, /font-family='"PingFang SC"/, 'Chinese fonts first for Chinese text');
  const html = renderHTML(compile('## 甲\n- 甲一 | 解释 | [文章标题](https://example.com/a)\n- 甲二 | 解释 | 第7回').scene, '<svg></svg>');
  assert.ok(html.includes('>文章标题</a>') && html.includes('（第7回）') && html.includes("'来源：'"));
});

test('Chinese explanations wrap inside their column, with quotes and ellipses measured full width', () => {
  const note = '“甲”'.repeat(30) + '……' + '“乙”'.repeat(10);
  const res = compile(`## 层\n- 引号 | ${note} | 第1回\n- 二 | 解释 | 第2回\n- 三 | 解释 | 第3回`, { explain: true });
  const E = res.scene.explainBlock;
  const NS = '，。、；：！？）》」』”’…';
  for (const col of E.cols) for (const e of col) {
    if (e.head) continue;
    e.segs.forEach((line, j) => {
      // every character here is drawn a full em wide by a Chinese font
      const w = line.reduce((sum, [st, x]) => sum + [...x].length * E.EFS * (st === 'b' ? 1.07 : 1), 0);
      assert.ok(w <= E.colW - 30 * res.scene.k + 0.5, `line ${j} of item ${e.n} is ${w} wide`);
      if (j > 0) assert.ok(!NS.includes(line[0][1][0]), `line ${j} of item ${e.n} starts with ${line[0][1][0]}`);
    });
  }
  // a source is never split: it ends the last line, whole
  const first = E.cols[0].find((e) => e.n === 1);
  const tail = first.segs.at(-1).at(-1);
  assert.deepEqual(tail, ['m', '（第1回）']);
  assert.equal(textWidth('“”', 10), 2 * 0.54 * 10, 'outside a Chinese layout the marks are narrow again');
});

test('the HTML page describes itself for search and link previews, and credits only when credit is on', () => {
  const page = (text) => { const r = compile(text); return renderHTML(r.scene, r.svg); };
  const en = page('# The Git Iceberg\n> From commit to reflog\n## Everyone\n- commit | saves a snapshot\n## Deep\n- reflog | where lost commits are');
  assert.match(en, /<meta name="description" content="From commit to reflog. 2 items in 2 tiers, each one explained.">/);
  assert.match(en, /<meta property="og:title" content="The Git Iceberg">/);
  assert.match(en, /<footer class="made"><a href="https:\/\/github.com\/zszdsze\/iceberg-anything">/);
  const zh = page('# 西游记冰山\n## 人人都知道\n- 大闹天宫 | 偷吃蟠桃\n- 紧箍咒 | 定心真言\n- 筋斗云');
  assert.match(zh, /<meta name="description" content="共 3 条，分 1 层，从人人都知道排到几乎没人知道。">/, 'no "each explained" when one item has no explanation');
  assert.ok(!page('credit: off\n## A\n- a | b').includes('class="made"'), 'credit: off removes the link too');
});

test('aspect: 3:4 stretches the bands; a taller iceberg keeps its height and says so', () => {
  const small = compile(`aspect: 3:4\n${make([4, 4, 4, 3])}`);
  assert.ok(Math.abs(small.scene.H - 1280 / 0.75) < 2, `H ${small.scene.H}`);
  assert.ok(small.scene.berg.tip.every(([, y]) => y <= small.scene.waterY + 0.01));
  const plain = compile(make([4, 4, 4, 3]));
  assert.ok(small.scene.waterY > plain.scene.waterY, 'the sky grows too');
  const tall = compile(`aspect: 2:1\n${make([4, 4, 4, 3])}`);
  assert.equal(tall.scene.H, plain.scene.H);
  assert.ok(tall.diagnostics.some((d) => d.code === 'aspect' && d.level === 'info' && d.line === 1));
  assert.ok(compile(`aspect: tall\n${make([4, 4, 4])}`).diagnostics.some((d) => d.code === 'option' && d.level === 'warn'));
  assert.equal(compile(make([4, 4, 4, 3]), { aspect: '4:5' }).scene.H, Math.ceil(1280 / 0.8));
});

test('settings that cannot be used are reported on their line, and diagnostics come in line order', () => {
  const res = compile(`# T\ntheme: neon\nwidth: 3000\nlang: fr\nwaterline: none\n${make([3, 3, 3])}\n- Item 2.0 | again`);
  const settings = res.diagnostics.filter((d) => d.code === 'theme' || d.code === 'option');
  assert.deepEqual(settings.map((d) => d.line), [2, 3, 4, 5]);
  assert.match(settings[1].message, /outside 900 to 2400, so 2400 is used/);
  assert.equal(res.scene.W, 2400);
  const order = res.diagnostics.map((d) => d.line ?? Infinity);
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.match(compile('## A\n- a | x\n- b\n- c | z').diagnostics.find((d) => d.code === 'notes').message, /^1 of 3 items has no explanation/);
});

test('labels move off the outline of the iceberg, and labels on the tip stay readable', () => {
  const crossX = (pts, y) => pts.flatMap(([x0, y0], i) => { const [x1, y1] = pts[(i + 1) % pts.length]; return (y0 <= y && y1 > y) || (y1 <= y && y0 > y) ? [x0 + ((y - y0) / (y1 - y0)) * (x1 - x0)] : []; });
  for (const f of ['llm.iceberg', 'llm.zh.iceberg', 'claude-code.iceberg']) {
    const res = compile(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
    const { placed, berg, LH } = res.scene;
    const onEdge = placed.filter((p) => {
      const top = p.y - p.fs * 0.8, bottom = p.y + (p.lines.length - 1) * LH + p.fs * 0.25;
      const shape = p.band.above ? berg.tip : berg.body;
      return [0, 1, 2, 3, 4].some((s) => crossX(shape, top + ((bottom - top) * s) / 4).some((x) => x > p.x && x < p.x + p.w));
    });
    assert.ok(placed.some((p) => p.nudged), `${f}: some labels were moved`);
    // what is left are rows with no room at all (the narrow bottom of the iceberg, a full row)
    assert.ok(onEdge.length <= 2, `${f}: ${onEdge.map((p) => p.it.label).join(', ')}`);
  }
  const night = compile(fs.readFileSync(path.join(root, 'examples/claude-code.iceberg'), 'utf8'), { theme: 'night' });
  const above = night.scene.placed.filter((p) => p.band.above);
  assert.ok(above.some((p) => p.onTip), 'some labels sit on the tip');
  for (const p of above) assert.equal(p.textColor, p.onTip ? THEMES.night.ink : THEMES.night.light, p.it.label);
});

test('explain mode numbers the items and prints every explanation', () => {
  const src = make([4, 5, 3]).replace('Explanation 0.1.', 'Explanation 0.1. | https://www.example.com/docs/a/').replace('Explanation 1.0.', 'Explanation 1.0. | Chapter 7');
  const plain = compile(src), ex = compile(src, { explain: 'on' });
  assert.ok(ex.scene.H > plain.scene.H + 200);
  assert.deepEqual(ex.scene.placed.map((p) => [p.x, p.y]), plain.scene.placed.map((p) => [p.x, p.y]), 'the iceberg itself does not move');
  assert.ok(ex.svg.includes('example.com/docs/a<') && ex.svg.includes('Chapter 7'), 'sources are printed, URLs shortened');
  assert.deepEqual(ex.scene.placed.map((p) => p.prefix), ex.scene.placed.map((_, i) => String(i + 1)));
  for (const it of ex.scene.doc.items) assert.ok(ex.svg.includes(it.note), `explanation of ${it.label}`);
  assert.ok(compile(`explain: on\n${src}`).scene.explainBlock, 'the setting works too');
  const drawn = (svg) => svg.replace(/<title>[\s\S]*?<\/title>/g, '').replace(/<metadata[\s\S]*?<\/metadata>/, '');
  assert.ok(!drawn(plain.svg).includes('Explanation 0.0.'), 'explanations are only tooltips by default');
  assert.ok(drawn(ex.svg).includes('Explanation 0.0.'), 'and drawn with explain');
});

test('language follows the text and drives the tags, the credit and the page', () => {
  const zh = compile('# 西游记冰山\n## 人人都知道\n- 大闹天宫 | 第五回到第七回\n## 深渊\n- 弼马温 | 第四回');
  assert.equal(zh.scene.lang, 'zh');
  assert.match(zh.svg, /第 1 层/);
  assert.match(zh.svg, /用 iceberg-anything 绘制/);
  assert.match(renderHTML(zh.scene, zh.svg), /<html lang="zh-CN">/);
  const en = compile('# Git\n## Everyone\n- git commit | x');
  assert.match(en.svg, /LEVEL 1/);
  assert.equal(docLang(parse('lang: en\n# 西游记\n## 人人\n- 悟空')), 'en');
  assert.ok(!compile('levels: off\n## A\n- x | y').svg.includes('LEVEL 1'));
  assert.ok(!compile('credit: off\n## A\n- x | y').svg.includes('made with'));
});

test('themes, aliases, waterline and width', () => {
  const src = make([5, 5, 5, 5]);
  for (const id of Object.keys(THEMES)) assert.ok(compile(src, { theme: id }).ok);
  assert.equal(compile(`theme: dark\n${src}`).scene.theme.id, 'night');
  const two = compile(`waterline: 2\n${src}`);
  assert.equal(two.scene.bands.filter((b) => b.above).length, 2);
  assert.ok(compile(`waterline: 9\n${src}`).diagnostics.some((d) => d.code === 'waterline'));
  const wide = compile(`width: 1920\n${src}`);
  assert.equal(wide.scene.W, 1920);
  assert.ok(wide.scene.FS > compile(src).scene.FS);
});

test('the SVG embeds the source, escapes text and is deterministic', () => {
  const src = '# A <b> & "c"\n## T\n- x < y & z | note with <tags>\n';
  const a = compile(src), b = compile(src);
  assert.equal(a.svg, b.svg);
  assert.ok(a.svg.includes('A &lt;b&gt; &amp; &quot;c&quot;'));
  assert.ok(a.svg.includes('x &lt; y &amp; z'));
  assert.ok(a.svg.includes('<![CDATA[# A <b>'));
  assert.notEqual(compile(src.replace('# A', '# B')).scene.berg.body.join(), a.scene.berg.body.join(), 'the shape comes from the title');
});

test('the HTML page carries every explanation and cannot be broken by the text', () => {
  const res = compile('## T\n- a | </script><script>alert(1)</script> | https://example.com\n- b | plain');
  const html = renderHTML(res.scene, res.svg);
  assert.ok(!html.includes('</script><script>alert(1)'));
  assert.ok(html.includes('\\u003c/script>'), 'the data block is escaped');
  assert.ok(html.includes('&lt;/script&gt;&lt;script&gt;alert(1)'), 'the embedded source is escaped text');
  assert.ok(html.includes('"source":"https://example.com"'));
  assert.ok(html.includes('<header class="top">') && !/\.bar\{position:fixed/.test(html), 'the buttons sit in the page, not over it');
  // every explanation is listed under the poster as well, and the page script parses
  const list = renderHTML(compile('## T\n- a | x | https://example.com/a\n- b | y | Chapter 7\n- c').scene, '<svg></svg>');
  assert.equal((list.match(/<p><span class="n">/g) || []).length, 3);
  assert.ok(list.includes('<a href="https://example.com/a"') && list.includes('(Chapter 7)'));
  assert.doesNotThrow(() => new Function(list.match(/<script>([\s\S]*?)<\/script>/)[1]));
  const ex = compile('## T\n- a | x', { explain: 'on' });
  assert.ok(!renderHTML(ex.scene, ex.svg).includes('<section class="list"'), 'with --explain the list is in the picture');
});

test('every template passes check with no warnings', () => {
  for (const lang of ['en', 'zh']) {
    for (const [k, src] of Object.entries(TEMPLATES[lang])) {
      const res = compile(src);
      assert.ok(res.ok, `${lang}/${k}`);
      assert.deepEqual(res.diagnostics.filter((d) => d.level !== 'info').map((d) => d.message), [], `${lang}/${k}`);
      assert.ok(res.scene.doc.items.every((it) => it.note), `${lang}/${k}: every item explained`);
      assert.equal(res.scene.lang, lang);
    }
  }
});

test('every example passes check with no warnings', () => {
  const dir = path.join(root, 'examples');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.iceberg')) : [];
  for (const f of files) {
    const res = compile(fs.readFileSync(path.join(dir, f), 'utf8'));
    assert.ok(res.ok, f);
    assert.deepEqual(res.diagnostics.filter((d) => d.level !== 'info').map((d) => d.message), [], f);
  }
});

test('the SKILL.md example is a valid iceberg', () => {
  const md = fs.readFileSync(path.join(root, 'skills/iceberg/SKILL.md'), 'utf8');
  const block = /```markdown\n([\s\S]*?)```/.exec(md)[1];
  const res = compile(block);
  assert.ok(res.ok);
  assert.deepEqual(res.diagnostics.filter((d) => d.level !== 'info'), []);
  assert.match(res.scene.doc.items[2].note, /continued on an indented line/);
});

test('the CLI renders, checks and starts new icebergs', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'iceberg-test-'));
  const run = (...args) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', cwd: dir });
  assert.equal(run('new', 'git', '-o', 'git.iceberg').status, 0);
  const check = run('check', 'git.iceberg', '--strict');
  assert.equal(check.status, 0, check.stdout + check.stderr);
  assert.match(check.stdout, /30 items in 5 tiers/);
  const r = run('render', 'git.iceberg');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.statSync(path.join(dir, 'git.svg')).size > 1000);
  assert.ok(fs.statSync(path.join(dir, 'git.html')).size > 1000);
  const json = JSON.parse(run('check', 'git.iceberg', '--json').stdout);
  assert.equal(json.stats.items, 30);
  fs.writeFileSync(path.join(dir, 'bad.iceberg'), '# Nothing here\n');
  assert.equal(run('render', 'bad.iceberg').status, 1);
  assert.equal(run('new', 'nope').status, 2);
  const neon = run('render', 'git.iceberg', '--theme', 'neon');
  assert.equal(neon.status, 2);
  assert.match(neon.stderr, /unknown theme "neon"/);
  assert.match(run('themes').stdout, /night .*also: dark/);
  assert.equal(run('render', 'git.iceberg', '--aspect', 'wide').status, 2);
  const tall = run('render', 'git.iceberg', '--aspect', '3:4', '-o', 'tall.svg');
  assert.equal(tall.status, 0, tall.stderr);
  assert.match(fs.readFileSync(path.join(dir, 'tall.svg'), 'utf8'), /viewBox="0 0 1280 1707"/);
  fs.rmSync(dir, { recursive: true, force: true });
});
