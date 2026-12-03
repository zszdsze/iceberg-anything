// iceberg-anything · iceberg-core.mjs
// Turn anything into an iceberg chart.
//
// A zero-dependency parser, layout engine, linter and SVG renderer for
// `.iceberg` files. The same module runs in Node 18+ (see iceberg.mjs) and in
// any modern browser (see the playground in /site).
//
// MIT License · https://github.com/zszdsze/iceberg-anything

export const VERSION = '0.1.0';

/* ========================================================================== */
/* Themes                                                                     */
/* ========================================================================== */

const SANS = '"Helvetica Neue", Helvetica, Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", sans-serif';
const SERIF = 'Georgia, "Times New Roman", "Songti SC", STSong, "Noto Serif CJK SC", "Noto Serif SC", serif';
// for Chinese text the Chinese fonts come first, so quotes and dashes get their full-width Chinese shapes
const SANS_ZH = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", "Helvetica Neue", Helvetica, Arial, sans-serif';
const SERIF_ZH = '"Songti SC", STSong, "Noto Serif CJK SC", "Noto Serif SC", Georgia, "Times New Roman", serif';

// water: colours from the surface to the abyss; the tiers below the waterline
// take evenly spaced stops from this ramp.
export const THEMES = {
  classic: {
    label: 'Classic', font: SANS, titleFont: SANS,
    sky: ['#F7FCFF', '#D3EEFA'], stars: false,
    water: ['#9FD8EE', '#5FB6DC', '#3590C4', '#226BA4', '#174D84', '#103663', '#0A2445', '#05142B', '#020A17'],
    ice: '#FFFFFF', iceShade: '#D7ECF7', iceEdge: '#8EC3DC', bodyOpacity: 0.17,
    ink: '#0B2540', muted: '#4B6B82', light: '#F2F8FC', lightMuted: '#A9C5D9', titleInk: '#0B2540',
  },
  night: {
    label: 'Night', font: SANS, titleFont: SANS,
    sky: ['#070D18', '#13243C'], stars: true,
    water: ['#1E4E70', '#18405E', '#12334D', '#0D273D', '#091C2E', '#061421', '#030C16', '#02070D', '#010306'],
    ice: '#E9F4FB', iceShade: '#B5D0E2', iceEdge: '#86AFC9', bodyOpacity: 0.12,
    ink: '#0B2540', muted: '#4B6B82', light: '#EAF2F8', lightMuted: '#8FA9BD', titleInk: '#EAF2F8',
  },
  paper: {
    label: 'Paper', font: SANS, titleFont: SERIF,
    sky: ['#F7F2E6', '#ECE2CC'], stars: false,
    water: ['#C3D7D3', '#9ABDB9', '#74A1A2', '#56838A', '#3F6671', '#2D4D58', '#203741', '#15252D', '#0C161B'],
    ice: '#FFFDF7', iceShade: '#D9D4C6', iceEdge: '#A99F86', bodyOpacity: 0.16,
    ink: '#2A2520', muted: '#6F6553', light: '#F6F1E4', lightMuted: '#B8B19F', titleInk: '#2A2520',
  },
};

export const THEME_ALIAS = { light: 'classic', default: 'classic', blue: 'classic', dark: 'night', black: 'night', vintage: 'paper', retro: 'paper', cream: 'paper', print: 'paper' };

export function resolveTheme(name) {
  const key = String(name || 'classic').trim().toLowerCase();
  const id = THEMES[key] ? key : THEME_ALIAS[key];
  return id ? { id, ...THEMES[id] } : null;
}

/* ========================================================================== */
/* Small helpers                                                              */
/* ========================================================================== */

function isWide(c) {
  return (c >= 0x1100 && c <= 0x115f) || (c >= 0x2e80 && c <= 0xa4cf) || (c >= 0xac00 && c <= 0xd7a3) ||
    (c >= 0xf900 && c <= 0xfaff) || (c >= 0xfe30 && c <= 0xfe4f) || (c >= 0xff00 && c <= 0xff60) ||
    (c >= 0xffe0 && c <= 0xffe6) || (c >= 0x20000 && c <= 0x3fffd);
}

// Approximate advance width of a string in px (Helvetica-like metrics; CJK full width).
// Chinese fonts draw curly quotes, the ellipsis and the long dash a full em wide (Latin fonts draw them narrow).
// Chinese icebergs put the Chinese fonts first, so compile() measures them wide while it lays one out.
const ZH_WIDE_MARKS = '“”‘’…—';
let wideMarks = false;

export function textWidth(str, size, bold = false) {
  let w = 0;
  for (const ch of String(str)) {
    const c = ch.codePointAt(0);
    if (isWide(c) || (wideMarks && ZH_WIDE_MARKS.includes(ch))) w += 1.0;
    else if (c >= 0x1f300 && c <= 0x1faff) w += 1.2;
    else if (ch === ' ') w += 0.28;
    else if ("iIl.,:;|!'`·".includes(ch)) w += 0.27;
    else if ('fjrt()[]{}/\\-'.includes(ch)) w += 0.37;
    else if ('mwMW@%'.includes(ch)) w += 0.85;
    else if (ch >= 'A' && ch <= 'Z') w += 0.68;
    else if (ch >= '0' && ch <= '9') w += 0.56;
    else w += 0.54;
  }
  return w * size * (bold ? 1.07 : 1);
}

const r1 = (v) => (Math.round(v * 10) / 10).toString();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CJK = /[㐀-鿿]/u;

function hexRgb(h) {
  let s = String(h).replace('#', '');
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
}
function rgbHex(c) { return `#${c.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`; }
function mix(a, b, t) { const x = hexRgb(a), y = hexRgb(b); return rgbHex(x.map((v, i) => v + (y[i] - v) * t)); }
function luminance(h) {
  const [r, g, b] = hexRgb(h).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

// small deterministic PRNG, so the same file always draws the same iceberg
function hashString(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Closing marks never start a line and opening marks never end one (the usual Chinese line-breaking rules).
const NO_LINE_START = '，。、；：！？）》」』】〕〉”’…·・,.;:!?)]}';
const NO_LINE_END = '（《「『【〔〈“‘([{';

// The pieces a line may break between: a Chinese character or mark, a word, or a run of spaces. A closing mark
// sticks to what comes before it, an opening mark to what comes after it, and a ——/…… pair stays together.
function breakUnits(para) {
  const raw = para.match(/[㐀-鿿　-〿＀-￯“”‘’…—·・]|[^\s㐀-鿿　-〿＀-￯“”‘’…—·・]+|\s+/gu) || [''];
  const out = [];
  for (const tok of raw) {
    const prev = out[out.length - 1];
    const space = (x) => /^\s+$/.test(x);
    if (prev !== undefined && !space(tok) && !space(prev) && (NO_LINE_START.includes(tok[0]) || NO_LINE_END.includes(prev.slice(-1)) || (tok === '—' && prev.endsWith('—')))) out[out.length - 1] = prev + tok;
    else out.push(tok);
  }
  return out;
}

// Break text into lines no wider than max: at spaces, or between Chinese characters.
function wrapText(text, size, max, bold = false) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const unit of breakUnits(para)) {
      const next = line + unit;
      if (line.trim() && !/^\s+$/.test(unit) && textWidth(next.trimEnd(), size, bold) > max) {
        out.push(line.trimEnd());
        line = unit;
      } else line = next;
    }
    out.push(line.trimEnd());
  }
  return out;
}

// The two-line split (at a space, or next to a Chinese character) whose longer line is shortest.
function bestSplit(text, fs, bold = false) {
  const chars = [...text];
  let best = null;
  for (let i = 1; i < chars.length; i++) {
    const prev = chars[i - 1], ch = chars[i];
    let a, b;
    if (ch === ' ') { a = chars.slice(0, i).join(''); b = chars.slice(i + 1).join(''); }
    else if (prev !== ' ' && (CJK.test(prev) || CJK.test(ch)) && !'，。、；：！？）》」』·'.includes(ch) && !'（《「『·'.includes(prev)) { a = chars.slice(0, i).join(''); b = chars.slice(i).join(''); }
    else continue;
    a = a.trimEnd(); b = b.trimStart();
    if (!a || !b) continue;
    const w = Math.max(textWidth(a, fs, bold), textWidth(b, fs, bold));
    if (!best || w < best.w) best = { w, lines: [a, b] };
  }
  return best;
}

function ellipsize(s, fs, max, bold = false) {
  let out = s;
  while (out.length > 1 && textWidth(`${out}…`, fs, bold) > max) out = out.slice(0, -1);
  return `${out.trimEnd()}…`;
}

/* ========================================================================== */
/* Parser                                                                     */
/* ========================================================================== */

const SETTINGS = ['theme', 'footnote', 'waterline', 'width', 'explain', 'credit', 'lang', 'levels', 'aspect'];

// "3:4", "3/4", "4x5" or a plain width/height ratio; null when it cannot be read
export function parseAspect(v) {
  const t = String(v ?? '').trim();
  const m = /^(\d+(?:\.\d+)?)\s*[:/x×]\s*(\d+(?:\.\d+)?)$/i.exec(t);
  const r = m ? Number(m[1]) / Number(m[2]) : Number(t);
  return t && Number.isFinite(r) && r >= 0.25 && r <= 4 ? r : null;
}

// Split a line on "|" (or the full-width "｜" that Chinese input methods type). A bar written as \| is part
// of the text, and so is a bar inside a `code span` (shell pipes are common content: `git log | head`).
export function splitBars(text) {
  const ticks = [];
  for (let i = 0; i < text.length; i++) if (text[i] === '`' && text[i - 1] !== '\\') ticks.push(i);
  const inCode = (i) => { for (let j = 0; j + 1 < ticks.length; j += 2) if (i > ticks[j] && i < ticks[j + 1]) return true; return false; };
  const out = [];
  let cur = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '\\' && (text[i + 1] === '|' || text[i + 1] === '｜')) { cur += text[i + 1]; i++; continue; }
    if ((ch === '|' || ch === '｜') && !inCode(i)) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out;
}

function parseTier(text, ln) {
  const parts = splitBars(text);
  return { name: parts[0].trim(), desc: parts.slice(1).join('|').trim(), items: [], ln };
}

function parseItem(text, ln, diag) {
  const parts = splitBars(text).map((p) => p.trim());
  let label = parts[0];
  let source = parts.slice(2).join(' | ').trim();
  let m;
  // [label](https://…) puts the link in the source
  if ((m = /^\[([^\]]+)\]\((\S+?)\)$/.exec(label))) { label = m[1]; if (!source) source = m[2]; }
  label = label.replace(/^\*\*(.+)\*\*$/, '$1').replace(/^__(.+)__$/, '$1').replace(/^`(.+)`$/, '$1').replace(/\\n/g, '\n').trim();
  const note = (parts[1] || '').trim();
  if (!label) return null;
  // [title](https://…) as the source: a link with a readable title
  let sourceTitle = '';
  if ((m = /^\[([^\]]+)\]\((https?:\/\/\S+?)\)$/.exec(source))) { sourceTitle = m[1].trim(); source = m[2]; }
  const fix = 'Write \\| for a "|" that is part of the text, or put commands in backticks (`git log | head`).';
  if (parts.length > 3) diag('warn', 'separator', `"${label.replace(/\n/g, ' ')}" has ${parts.length - 1} "|" separators, but an item takes at most two (label | explanation | source), so the rest went into the source. ${fix}`, ln);
  else if (/https?:\/\//.test(source) && source.replace(/https?:\/\/\S+/g, ' ').trim().split(/\s+/).length >= 6) diag('info', 'separator', `The source of "${label.replace(/\n/g, ' ')}" reads like a sentence followed by a link, so a "|" inside the label or the explanation may have split it. ${fix}`, ln);
  return { label, note, source, sourceTitle, ln };
}

export function parse(src) {
  const doc = { title: '', subtitle: '', options: {}, optionLines: {}, tiers: [], items: [], diagnostics: [] };
  const diag = (level, code, message, line) => doc.diagnostics.push({ level, code, message, line });
  const lines = String(src ?? '').replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
  let tier = null, last = null, fence = false, comment = false;
  lines.forEach((raw, i) => {
    const ln = i + 1;
    const line = raw.replace(/\s+$/, '');
    if (/^\s*(```|~~~)/.test(line)) { fence = !fence; last = null; return; }
    if (fence) return;
    if (comment) { if (line.includes('-->')) comment = false; return; }
    if (/^\s*<!--/.test(line)) { if (!line.includes('-->')) comment = true; return; }
    if (/^\s*\/\//.test(line)) return;
    if (!line.trim()) { last = null; return; }
    // an indented line right under an item continues its note
    if (last && /^\s{2,}\S/.test(line) && !/^\s*(?:[-*•+]|\d{1,3}[.)、])\s*/.test(line)) {
      last.note = last.note ? `${last.note} ${line.trim()}` : line.trim();
      return;
    }
    let m;
    if ((m = /^#\s+(.+)$/.exec(line))) { doc.title = m[1].trim(); last = null; return; }
    if ((m = /^>\s?(.*)$/.exec(line))) { doc.subtitle = doc.subtitle ? `${doc.subtitle}\n${m[1].trim()}` : m[1].trim(); last = null; return; }
    if ((m = /^#{2,4}\s*(.*)$/.exec(line))) {
      tier = parseTier(m[1], ln);
      if (!tier.name) { tier.name = `Level ${doc.tiers.length + 1}`; diag('warn', 'tier-name', `A "##" heading has no name, so it is called "${tier.name}". Name the tier after who knows these things ("Everyone knows", "Only the source code knows").`, ln); }
      doc.tiers.push(tier);
      last = null;
      return;
    }
    if ((m = /^\s*(?:[-*•+]\s+|\d{1,3}[.)]\s+|\d{1,3}、\s*)(.*)$/.exec(line))) {
      if (!tier) {
        tier = { name: 'Level 1', desc: '', items: [], ln };
        doc.tiers.push(tier);
        diag('warn', 'tier-name', `Items before the first "## Tier" heading go into a tier called "Level 1". Add a heading such as "## Everyone knows" above line ${ln}.`, ln);
      }
      const it = parseItem(m[1], ln, diag);
      if (it) { it.tier = doc.tiers.length - 1; tier.items.push(it); doc.items.push(it); last = it; }
      return;
    }
    if ((m = /^([A-Za-z][\w-]*)\s*[:：]\s*(.*)$/.exec(line.trim()))) {
      const key = m[1].toLowerCase();
      if (SETTINGS.includes(key)) { doc.options[key] = m[2].trim(); doc.optionLines[key] = ln; }
      else diag('warn', 'option', `Unknown setting "${m[1]}". Settings are: ${SETTINGS.join(', ')}.`, ln);
      last = null;
      return;
    }
    diag('warn', 'syntax', `Skipped a line that is not a title (#), a tier (##), an item (- ) or a setting (key: value): "${line.trim().slice(0, 48)}". A note that runs on must be indented under its item.`, ln);
  });

  // checks that need the whole file
  const items = doc.items;
  if (!doc.tiers.length) diag('error', 'empty', 'No tiers yet. Start with a heading such as "## Everyone knows" and list items under it with "- ".');
  else if (!items.length) diag('error', 'empty', 'No items yet. List items under each tier with "- Label | one-sentence explanation".');
  doc.tiers.forEach((t) => { if (!t.items.length && items.length) diag('warn', 'empty-tier', `The tier "${t.name}" has no items. Add some or remove the heading.`, t.ln); });
  const seen = new Map();
  for (const it of items) {
    const key = it.label.toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(key)) diag('warn', 'duplicate', `"${it.label.replace(/\n/g, ' ')}" appears twice (lines ${seen.get(key).ln} and ${it.ln}). Keep the one in the tier where most people would find it.`, it.ln);
    else seen.set(key, it);
  }
  if (doc.tiers.length > 10) diag('warn', 'tiers', `${doc.tiers.length} tiers is too many to tell apart. Merge them into 5 to 8.`);
  else if (items.length && doc.tiers.length < 3) diag('info', 'tiers', `Only ${doc.tiers.length} tier${doc.tiers.length === 1 ? '' : 's'}. An iceberg reads best with 5 to 8, from what everyone knows down to what almost nobody does.`);
  if (items.length > 160) diag('warn', 'size', `${items.length} items is a lot for one iceberg. Cut the weakest or split it into two icebergs.`);
  else if (items.length && items.length < 15) diag('info', 'small', `Only ${items.length} items. An iceberg reads best with 30 to 70.`);
  doc.tiers.forEach((t) => {
    if (t.items.length > 22) diag('warn', 'crowded', `The tier "${t.name}" has ${t.items.length} items, so its band gets very tall. Keep tiers to about 6 to 14 items; split it or move some deeper or shallower.`, t.ln);
  });
  const withNotes = items.filter((it) => it.note).length;
  if (items.length && withNotes === 0) diag('info', 'notes', 'No item has an explanation. Add one sentence after "|" ("- Glitch tokens | Rare tokens the model never learned …"): the HTML page shows it when someone clicks the item, and "explain: on" prints them under the iceberg.');
  else if (withNotes && withNotes < items.length) {
    const missing = items.filter((it) => !it.note);
    diag('info', 'notes', `${missing.length} of ${items.length} items ${missing.length === 1 ? 'has' : 'have'} no explanation (${missing.slice(0, 3).map((it) => `"${it.label.replace(/\n/g, ' ')}"`).join(', ')}${missing.length > 3 ? ', …' : ''}). Deep items need one most: they are the ones nobody has heard of.`);
  }
  // settings whose values cannot be used as written
  const O = doc.options, OL = doc.optionLines;
  if (O.theme && !resolveTheme(O.theme)) diag('warn', 'theme', `Unknown theme "${O.theme}", so classic is used. Themes are: ${Object.keys(THEMES).join(', ')}.`, OL.theme);
  if (O.width !== undefined) {
    const w = Number(O.width);
    if (!O.width || !Number.isFinite(w)) diag('warn', 'option', `"width: ${O.width}" is not a number, so 1280 is used. Give the canvas width in px, 900 to 2400.`, OL.width);
    else if (w < 900 || w > 2400) diag('warn', 'option', `"width: ${O.width}" is outside 900 to 2400, so ${clamp(Math.round(w), 900, 2400)} is used.`, OL.width);
  }
  if (O.waterline !== undefined && !(Number(O.waterline) >= 1)) diag('warn', 'option', `"waterline: ${O.waterline}" is not a number of tiers, so 1 is used. Use 1, or 2 for a big top tier.`, OL.waterline);
  if (O.lang && !/^(zh|en)/i.test(O.lang)) diag('warn', 'option', `"lang: ${O.lang}" is not supported, so the language is detected from the text. Use zh or en.`, OL.lang);
  if (O.aspect && !parseAspect(O.aspect)) diag('warn', 'option', `"aspect: ${O.aspect}" cannot be read, so the iceberg keeps its natural height. Use width:height, such as 3:4 or 4:5.`, OL.aspect);
  return doc;
}

export function docLang(doc) {
  const set = String(doc.options.lang || '').trim().toLowerCase();
  if (/^zh/.test(set)) return 'zh';
  if (/^en/.test(set)) return 'en';
  // explanations are prose, so they say the most about the language (labels are often commands or names)
  const text = [doc.title || '', ...doc.tiers.map((t) => `${t.name} ${t.desc}`), ...doc.items.map((it) => `${it.label} ${it.note}`)].join(' ');
  if (/[぀-ヿ가-힯]/.test(text)) return 'en';
  const han = (text.match(/[㐀-鿿]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  return han * 2 > latin ? 'zh' : 'en';
}

const flag = (v, def) => {
  if (v === undefined || v === null || v === '') return def;
  return !/^(off|no|false|0|none|hide|hidden)$/i.test(String(v).trim());
};

/* ========================================================================== */
/* Layout                                                                     */
/* ========================================================================== */

const UI = {
  en: { level: (n) => `LEVEL ${n}`, credit: 'made with iceberg-anything', explained: 'Explained', surface: 'above the water' },
  zh: { level: (n) => `第 ${n} 层`, credit: '用 iceberg-anything 绘制', explained: '逐条解释', surface: '水面以上' },
};

export function layout(doc, opts = {}) {
  const diags = [];
  const warn = (code, message, line) => diags.push({ level: 'warn', code, message, line });
  const info = (code, message, line) => diags.push({ level: 'info', code, message, line });
  const theme = resolveTheme(opts.theme || doc.options.theme) || resolveTheme('classic');
  const lang = docLang(doc);
  const ui = UI[lang];
  const font = lang === 'zh' ? SANS_ZH : theme.font;
  const titleFont = lang === 'zh' ? (theme.titleFont === SERIF ? SERIF_ZH : SANS_ZH) : theme.titleFont;
  const tiers = doc.tiers.filter((t) => t.items.length);
  const explain = flag(opts.explain ?? doc.options.explain, false);
  const showLevels = flag(doc.options.levels, true);
  const credit = opts.credit === false ? false : flag(doc.options.credit, true);

  const W = clamp(Math.round(Number(opts.width || doc.options.width) || 1280), 900, 2400);
  const k = W / 1280; // everything scales with the width
  const M = 48 * k;
  const GUT = 196 * k;
  const FS = 19 * k;
  const LH = FS * 1.18;
  const ROW = FS * 2.15;
  const areaX0 = M + GUT, areaX1 = W - M, areaW = areaX1 - areaX0;
  // rows start a little in from the gutter (room for a number in front of the first label with --explain)
  const LEFT = 24 * k, ROWW = areaW - LEFT - 12 * k;
  const cx = (areaX0 + areaX1) / 2;

  let waterline = Math.round(Number(doc.options.waterline));
  if (!Number.isFinite(waterline) || waterline < 1) waterline = 1;
  if (tiers.length > 1 && waterline > tiers.length - 1) {
    warn('waterline', `"waterline: ${doc.options.waterline}" leaves nothing under the water. Use 1 or 2.`, doc.optionLines.waterline);
    waterline = tiers.length - 1;
  }

  /* ---------- header ---------- */
  const TFS = 46 * k, SFS = 19 * k;
  const titleLines = doc.title ? wrapText(doc.title, TFS, W - 2 * M, true) : [];
  const subLines = doc.subtitle ? doc.subtitle.split('\n').flatMap((s) => wrapText(s, SFS, W - 2 * M)) : [];
  let y = M + (titleLines.length ? TFS * 0.9 : 0);
  const header = { titleLines, subLines, TFS, SFS, titleY: y };
  y += (titleLines.length ? (titleLines.length - 1) * TFS * 1.12 : 0);
  header.subY = y + (subLines.length ? SFS * 1.7 : 0);
  y = header.subY + (subLines.length ? (subLines.length - 1) * SFS * 1.4 : 0) + 30 * k;
  const headBottom = y;

  /* ---------- items: fit the labels ---------- */
  const maxLabel = Math.min(320 * k, areaW * 0.42);
  let num = 0;
  const longLabels = [];
  const fitted = tiers.map((t) => t.items.map((it) => {
    num += 1;
    let fs = FS;
    // with --explain the number goes in the gap left of the label, so both modes draw the same picture
    const prefix = explain ? `${num}` : '';
    const pw = 0;
    let lines = it.label.split('\n');
    const widest = (ls, f) => Math.max(...ls.map((s) => textWidth(s, f, true)));
    if (lines.length === 1 && widest(lines, fs) + pw > maxLabel) {
      // a little too long: shrink a touch; clearly too long: break it in two, evenly
      const scale = (maxLabel - pw) / textWidth(lines[0], fs, true);
      const split = bestSplit(it.label, fs, true);
      if (scale >= 0.9 || !split) fs = Math.max(FS * 0.82, fs * scale);
      else lines = split.lines;
    }
    if (lines.length > 2) lines = [lines[0], lines.slice(1).join(CJK.test(it.label) ? '' : ' ')];
    while (fs > FS * 0.82 && widest(lines, fs) + pw > maxLabel) fs -= 0.5 * k;
    if (widest(lines, fs) + pw > maxLabel) {
      lines = lines.map((s) => (textWidth(s, fs, true) + pw > maxLabel ? ellipsize(s, fs, maxLabel - pw, true) : s));
      warn('label', `The label "${it.label.replace(/\n/g, ' ')}" is too long and is cut off. Keep labels to a few words (about ${lang === 'zh' ? '14 Chinese characters' : '30 characters'}) and put the rest in the explanation after "|".`, it.ln);
    }
    if (!it.label.includes('\n') && (lines.length > 1 || fs < FS * 0.95)) longLabels.push(it);
    const w = widest(lines, fs) + pw;
    return { it, num, lines, fs, prefix, pw, w, h: lines.length === 1 ? ROW : ROW + LH };
  }));
  if (longLabels.length) {
    const names = longLabels.slice(0, 3).map((it) => `"${it.label}"`).join(', ') + (longLabels.length > 3 ? ', …' : '');
    info('long-label', `${longLabels.length === 1 ? 'One label is' : `${longLabels.length} labels are`} long enough to shrink or break onto two lines (${names}). Labels of a few words keep the rows tidy; move the detail into the explanation.`, longLabels[0].ln);
  }

  /* ---------- rows ---------- */
  // pack with generous gaps and at most 7 items a row, so a row never reads as a crowded list
  const GAP0 = 52 * k, PER_ROW = 7;
  function packRows(list) {
    let rows = [];
    let row = [], x = 0;
    for (const f of list) {
      if (row.length && (x + f.w > ROWW || row.length >= PER_ROW)) { rows.push(row); row = []; x = 0; }
      row.push(f);
      x += f.w + GAP0;
    }
    if (row.length) rows.push(row);
    // same number of rows, spread evenly (7 + 1 becomes 4 + 4) when that still fits
    if (rows.length > 1) {
      const per = Math.ceil(list.length / rows.length);
      const even = [];
      for (let i = 0; i < list.length; i += per) even.push(list.slice(i, i + per));
      const fits = even.every((r) => r.reduce((s, f) => s + f.w, 0) + GAP0 * (r.length - 1) <= ROWW);
      if (even.length === rows.length && fits) rows = even;
    }
    return rows;
  }

  /* ---------- bands ---------- */
  const under = tiers.length - waterline;
  const ramp = theme.water;
  const waterColor = (i) => {
    // spread the tiers over the ramp, so that even a small iceberg ends in deep water
    const span = Math.min(ramp.length - 1, Math.max(5, under + 1));
    const t = under <= 1 ? 0 : (i / (under - 1)) * span;
    const a = Math.floor(t), f = t - a;
    return a >= ramp.length - 1 ? ramp[ramp.length - 1] : mix(ramp[a], ramp[a + 1], f);
  };
  const LFS = 15.5 * k, DFS = 12.5 * k, TAGFS = 10.5 * k;
  const bands = [];
  const rand = rng(hashString(doc.title + tiers.map((t) => t.name).join('|')));
  tiers.forEach((t, ti) => {
    const above = ti < waterline;
    const color = above ? null : waterColor(ti - waterline);
    const bg = above ? theme.sky[1] : color;
    const dark = luminance(bg) < 0.3;
    const rows = packRows(fitted[ti]);
    // tier label in the gutter
    const nameLines = wrapText(t.name, LFS, GUT - 26 * k, true);
    const descLines = t.desc ? wrapText(t.desc, DFS, GUT - 26 * k) : [];
    const labelH = (showLevels ? TAGFS * 1.9 : 0) + nameLines.length * LFS * 1.2 + (descLines.length ? 4 * k + descLines.length * DFS * 1.35 : 0);
    const padTop = 30 * k, padBottom = 22 * k;
    const rowsH = rows.reduce((s, r) => s + Math.max(...r.map((f) => f.h)), 0);
    let h = Math.max(padTop + rowsH + padBottom, labelH + 40 * k, above ? 0 : 112 * k);
    bands.push({ tier: t, ti, above, color, bg, dark, rows, nameLines, descLines, h, rowsH, padTop });
  });
  // the tip needs room above the water
  const aboveBands = bands.filter((b) => b.above);
  const aboveH = aboveBands.reduce((s, b) => s + b.h, 0);
  const minAbove = 200 * k;
  if (aboveH < minAbove) aboveBands[aboveBands.length - 1].h += minAbove - aboveH;
  // every tier above the water (one tier, or a high waterline): add a strip of sea for the iceberg to float in
  if (!bands.some((b) => !b.above)) {
    const color = theme.water[1];
    bands.push({ tier: null, ti: -1, above: false, color, bg: color, dark: luminance(color) < 0.3, rows: [], nameLines: [], descLines: [], h: 96 * k, rowsH: 0, padTop: 0 });
  }
  // the abyss holds the footer
  const footLines = doc.options.footnote ? wrapText(doc.options.footnote, 13 * k, W - 2 * M - 260 * k) : [];
  const footH = Math.max(footLines.length * 13 * k * 1.4, credit ? 16 * k : 0) + 34 * k;
  bands[bands.length - 1].h += footH;
  // aspect: 3:4 and the like stretch every band (in proportion) until the iceberg has that shape
  const aspectSetting = opts.aspect ?? doc.options.aspect;
  const aspect = parseAspect(aspectSetting);
  let stretch = 1;
  if (aspect) {
    const sum = bands.reduce((acc, b) => acc + b.h, 0);
    const natural = y + sum, target = W / aspect;
    if (target > natural + 1) {
      for (const b of bands) b.h += (target - natural) * (b.h / sum);
      stretch = (sum + target - natural) / sum;
    } else if (target < natural - 1) info('aspect', `At ${W}px wide this iceberg needs ${Math.round(natural)}px of height, more than ${aspectSetting} allows, so it keeps its natural height. Pick a taller shape (such as 3:4), or use fewer items.`, doc.optionLines.aspect);
  }

  for (const b of bands) { b.y = y; y += b.h; }
  const waterY = bands[waterline - 1].y + bands[waterline - 1].h;
  const bottomY = y;

  /* ---------- place the items ---------- */
  const placed = [];
  for (const b of bands) {
    const textColor = b.dark ? theme.light : theme.ink;
    const halo = b.above ? mix(theme.sky[0], theme.sky[1], 0.6) : b.bg;
    let ry = b.y + b.padTop + (b.h - (b === bands[bands.length - 1] ? footH : 0) - b.padTop - b.rowsH - 22 * k) / 2;
    b.rows.forEach((row, ri) => {
      const rowH = Math.max(...row.map((f) => f.h));
      const total = row.reduce((s, f) => s + f.w, 0);
      const free = ROWW - total;
      let gap = free / (row.length + 1);
      let x;
      const maxGap = 150 * k;
      if (gap > maxGap) { gap = maxGap; x = cx - (total + gap * (row.length - 1)) / 2; }
      else x = areaX0 + LEFT + gap;
      // stagger alternate rows a little, so the items look scattered rather than tabulated
      const shift = b.rows.length > 1 ? (ri % 2 ? 1 : -1) * Math.min(gap * 0.3, 26 * k) : 0;
      x = clamp(x + shift, areaX0 + LEFT, areaX1 - 4 * k - (total + gap * (row.length - 1)));
      for (const f of row) {
        const jitter = (rand() - 0.5) * 7 * k;
        const baseY = ry + (rowH - f.h) / 2 + FS * 1.05 + jitter;
        placed.push({ ...f, x, y: baseY, cxItem: x + f.w / 2, band: b, row: ri, textColor, halo });
        x += f.w + gap;
      }
      ry += rowH;
    });
  }

  /* ---------- the iceberg ---------- */
  const tipH = Math.min(aboveBands.reduce((s, b) => s + b.h, 0) * 0.86, 300 * k * Math.min(stretch, 1.6));
  const tipHalf = areaW * 0.2;
  const maxHalf = areaW * 0.46;
  const underH = bottomY - waterY;
  const depth = underH * (under > 1 ? 0.9 : 0.8) - footH * 0.3;
  const berg = icebergShape(cx, waterY, tipH, tipHalf, depth, maxHalf, rng(hashString(`${doc.title}·berg`)), k);

  /* ---------- labels: off the outline, readable on the tip ---------- */
  const PAD = 7 * k, MINGAP = 26 * k, STEP = 2 * k, SQUEEZE = 1.5;
  const boxOf = (p) => ({ L: p.x, R: p.x + p.w, T: p.y - p.fs * 0.8, B: p.y + (p.lines.length - 1) * LH + p.fs * 0.25 });
  // where the outline crosses the label's height, sampled from its top to its bottom
  const edgesAt = (p) => {
    const b = boxOf(p), shape = p.band.above ? berg.tip : berg.body, n = 4 + 2 * (p.lines.length - 1), xs = [];
    for (let s = 0; s <= n; s++) xs.push(...crossX(shape, b.T + ((b.B - b.T) * s) / n));
    return xs;
  };
  const touches = (p, x, xs) => xs.some((c) => c > x - PAD && c < x + p.w + PAD);
  const rowsOf = new Map();
  for (const p of placed) {
    const key = `${p.band.ti}:${p.row}`;
    if (!rowsOf.has(key)) rowsOf.set(key, []);
    rowsOf.get(key).push(p);
  }
  // In a row with a label on the outline, find the positions closest to the planned ones where no label
  // touches it: a small dynamic programme over a 2px grid. Moving a label costs its distance; squeezing
  // a gap below the planned one costs a little more, so neighbours move together instead of bunching up.
  for (const row of rowsOf.values()) {
    const edges = row.map(edgesAt);
    if (!row.some((p, i) => touches(p, p.x, edges[i]))) continue;
    const lo = areaX0 + LEFT, hi = areaX1 - 4 * k, G = Math.floor((hi - lo) / STEP) + 1, n = row.length;
    const cost = row.map((p, i) => Float64Array.from({ length: G }, (_, g) => {
      const x = lo + g * STEP;
      return x + p.w > hi ? Infinity : Math.abs(x - p.x) + (touches(p, x, edges[i]) ? 1e6 : 0);
    }));
    const dp = [Float64Array.from(cost[0])], from = [null];
    for (let i = 1; i < n; i++) {
      const prev = dp[i - 1], wPrev = row[i - 1].w;
      const plan = Math.max(MINGAP, row[i].x - (row[i - 1].x + wPrev));
      const needMin = Math.ceil((wPrev + MINGAP) / STEP), needPlan = Math.max(needMin, Math.ceil((wPrev + plan) / STEP));
      // running minimum of the previous row of costs, for predecessors far enough away to cost no squeeze
      const pre = new Float64Array(G), preAt = new Int32Array(G);
      for (let g = 0; g < G; g++) {
        if (g && pre[g - 1] <= prev[g]) { pre[g] = pre[g - 1]; preAt[g] = preAt[g - 1]; } else { pre[g] = prev[g]; preAt[g] = g; }
      }
      const cur = new Float64Array(G).fill(Infinity), arg = new Int32Array(G).fill(-1);
      for (let g = 0; g < G; g++) {
        let best = Infinity, at = -1;
        if (g - needPlan >= 0) { best = pre[g - needPlan]; at = preAt[g - needPlan]; }
        for (let gp = Math.max(0, g - needPlan + 1); gp <= g - needMin; gp++) {
          const c = prev[gp] + SQUEEZE * (plan - ((g - gp) * STEP - wPrev));
          if (c < best) { best = c; at = gp; }
        }
        if (at >= 0) { cur[g] = best + cost[i][g]; arg[g] = at; }
      }
      dp.push(cur); from.push(arg);
    }
    let g = 0;
    for (let j = 1; j < G; j++) if (dp[n - 1][j] < dp[n - 1][g]) g = j;
    if (!Number.isFinite(dp[n - 1][g])) continue;
    const xs = [];
    for (let i = n - 1; i >= 0; i--) { xs[i] = lo + g * STEP; g = from[i] ? from[i][g] : g; }
    row.forEach((p, i) => {
      const dx = xs[i] - p.x;
      if (Math.abs(dx) > STEP) { p.x += dx; p.cxItem += dx; p.nudged = dx; }
    });
  }
  // a label on the tip sits on ice, not sky: in a dark sky its colours flip
  const tipColor = mix(theme.ice, theme.iceShade, 0.3);
  for (const p of placed) {
    if (!p.band.above) continue;
    const b = boxOf(p);
    if (!insidePoly(berg.tip, (b.L + b.R) / 2, (b.T + b.B) / 2)) continue;
    p.onTip = true;
    p.halo = tipColor;
    p.textColor = contrast(theme.ink, tipColor) >= contrast(theme.light, tipColor) ? theme.ink : theme.light;
  }

  /* ---------- explained list ---------- */
  let explainBlock = null;
  if (explain) {
    const EFS = 14 * k, colGap = 36 * k;
    const colW = (W - 2 * M - colGap) / 2;
    const entries = [];
    let n = 0;
    tiers.forEach((t, ti) => {
      entries.push({ head: true, ti, lines: wrapText(t.name, EFS * 1.08, colW, true), h: EFS * 1.08 * 1.3 + 10 * k });
      for (const it of t.items) {
        n += 1;
        const label = it.label.replace(/\n/g, ' ');
        const maxW = colW - 30 * k;
        // the source goes at the end, whole: on the last line if it fits there, otherwise on a line of its own
        let src = it.sourceTitle || it.source.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
        const wrapSrc = (x) => (lang === 'zh' ? `（${x}）` : `· ${x}`);
        if (src && textWidth(wrapSrc(src), EFS) > maxW) src = ellipsize(src, EFS, maxW - textWidth(wrapSrc(''), EFS));
        const tail = src ? wrapSrc(src) : '';
        const main = it.note ? `${label}${labelSep(label, lang)}${it.note}` : label;
        // the label is drawn bold: leave room for the extra width it takes
        const lines = wrapText(main, EFS, maxW - (textWidth(label, EFS, true) - textWidth(label, EFS)));
        let at = 0;
        const segs = lines.map((l) => {
          const i0 = Math.max(at, main.indexOf(l, at));
          at = i0 + l.length;
          const cut = clamp(label.length, i0, at);
          const out = [];
          if (cut > i0) out.push(['b', l.slice(0, cut - i0)]);
          if (at > cut) out.push(['', l.slice(cut - i0)]);
          return out;
        });
        if (tail) {
          const last = segs[segs.length - 1];
          const lastW = last.reduce((w, [st, x]) => w + textWidth(x, EFS, st === 'b'), 0);
          const gap = lang === 'zh' ? '' : ' ';
          if (lastW + textWidth(gap + tail, EFS) <= maxW) last.push(['m', gap + tail]);
          else segs.push([['m', tail]]);
        }
        entries.push({ n, it, segs, h: segs.length * EFS * 1.4 + 6 * k });
      }
    });
    const total = entries.reduce((s, e) => s + e.h, 0);
    // split into two columns of about equal height, never right after a tier heading
    let acc = 0, cut = entries.length;
    for (let i = 0; i < entries.length; i++) { if (acc + entries[i].h / 2 > total / 2 && !entries[i - 1]?.head) { cut = i; break; } acc += entries[i].h; }
    if (entries[cut]?.head === undefined && entries[cut - 1]?.head) cut -= 1;
    else if (cut > 2 && entries[cut - 2]?.head && !entries[cut]?.head) cut -= 2; // not a heading and one item at the bottom
    const cols = [entries.slice(0, cut), entries.slice(cut)];
    if (cols[1].length && !cols[1][0].head) {
      const ti = cols[1][0].it.tier;
      const name = `${tiers.findIndex((t) => t === doc.tiers[ti]) >= 0 ? doc.tiers[ti].name : ''} …`;
      cols[1].unshift({ head: true, ti, lines: wrapText(name, EFS * 1.08, colW, true), h: EFS * 1.08 * 1.3 + 10 * k });
    }
    const colH = cols.map((c) => c.reduce((s, e) => s + e.h, 0));
    const headH = 64 * k;
    explainBlock = { y: bottomY, h: headH + Math.max(...colH) + 48 * k, cols, colW, colGap, EFS, headH };
  }

  const H = Math.ceil(bottomY + (explainBlock ? explainBlock.h : 0));

  // checks that need the layout
  const crowded = bands.filter((b) => b.tier && b.rows.length > 4);
  for (const b of crowded) info('rows', `The tier "${b.tier.name}" needs ${b.rows.length} rows. Fine, but 2 or 3 rows per tier keep the bands even; move a few items to a neighbouring tier or shorten long labels.`, b.tier.ln);

  return {
    doc, theme, lang, ui, font, titleFont, W, H, k, M, GUT, FS, LH, areaX0, areaX1, cx, header, headBottom, bands, waterline, waterY, bottomY,
    placed, berg, explain, explainBlock, footLines, credit, showLevels, LFS, DFS, TAGFS, diagnostics: diags,
  };
}

// Between a label and its explanation: "：" in Chinese (nothing after a label that ends in ？ or ！), " — " otherwise.
const labelSep = (label, lang) => (lang === 'zh' ? (/[？！?!。…：]$/.test(label.trim()) ? '' : '：') : ' — ');

// Where a polygon's edges cross the height y.
function crossX(pts, y) {
  const xs = [];
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
  }
  return xs;
}
const insidePoly = (pts, x, y) => crossX(pts, y).filter((cx) => cx < x).length % 2 === 1;

// The iceberg: a faceted tip above the waterline and a wide body below it.
function icebergShape(cx, waterY, tipH, tipHalf, depth, maxHalf, rand, k) {
  const jag = (pts, amp, step) => {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const len = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(1, Math.round(len / step));
      for (let j = 1; j <= n; j++) {
        const t = j / n;
        if (j === n) { out.push([x1, y1]); break; }
        const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
        const d = (rand() - 0.5) * 2 * amp;
        out.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]);
      }
    }
    return out;
  };
  // tip: two peaks, the left one higher
  const tipRel = [[-1, 1], [-0.86, 0.78], [-0.66, 0.6], [-0.48, 0.36], [-0.3, 0.2], [-0.12, 0.02], [-0.04, 0], [0.06, 0.12], [0.18, 0.08], [0.3, 0.22], [0.46, 0.4], [0.66, 0.6], [0.84, 0.82], [1, 1]];
  const tip = tipRel.map(([x, yy]) => [cx + x * tipHalf, waterY - (1 - yy) * tipH]);
  const tipJag = jag(tip, 3.5 * k, 26 * k).map(([x, y]) => [x, Math.min(waterY, y)]);
  // the shaded right face of the tip: from the main peak down to the water
  const peak = tip[6];
  const tipRidge = jag([[cx + 0.2 * tipHalf, waterY], [cx + 0.13 * tipHalf, waterY - tipH * 0.3], [cx + 0.1 * tipHalf, waterY - tipH * 0.62], peak], 4 * k, 18 * k);
  // jag() keeps the corner points' coordinates, so the peak can be found by position
  const pi = tipJag.findIndex(([x, y]) => Math.abs(x - peak[0]) < 0.01 && Math.abs(y - peak[1]) < 0.01);
  const tipShade = [...tipJag.slice(Math.max(0, pi)), ...tipRidge.slice(0, -1)];
  // body: right profile from the waterline down, left profile from the bottom up
  const R = [[0, 1.02 * tipHalf], [0.05, 1.5 * tipHalf], [0.17, 0.86 * maxHalf], [0.33, 1.0 * maxHalf], [0.5, 0.9 * maxHalf], [0.66, 0.68 * maxHalf], [0.8, 0.43 * maxHalf], [0.92, 0.17 * maxHalf], [1, 0.02 * maxHalf]];
  const L = [[0, 1.02 * tipHalf], [0.07, 1.6 * tipHalf], [0.21, 0.9 * maxHalf], [0.39, 0.97 * maxHalf], [0.57, 0.82 * maxHalf], [0.73, 0.56 * maxHalf], [0.87, 0.29 * maxHalf], [0.97, 0.07 * maxHalf], [1, 0.02 * maxHalf]];
  // the jagged edge must not poke through the surface
  const below = (pts) => pts.map(([x, y]) => [x, Math.max(waterY, y)]);
  const right = below(jag(R.map(([t, h]) => [cx + h, waterY + t * depth]), 9 * k, 46 * k));
  const left = below(jag(L.map(([t, h]) => [cx - h, waterY + t * depth]), 9 * k, 46 * k));
  const body = [...right, ...left.slice().reverse()];
  // the darker right half below the water
  const ridge = jag([[cx + 0.2 * tipHalf, waterY], [cx + 0.3 * maxHalf, waterY + 0.28 * depth], [cx + 0.22 * maxHalf, waterY + 0.6 * depth], [cx + 0.06 * maxHalf, waterY + 0.9 * depth], right[right.length - 1]], 6 * k, 50 * k);
  const bodyShade = [...ridge, ...right.slice().reverse()];
  return { tip: tipJag, tipShade, body, bodyShade, bottom: waterY + depth };
}

/* ========================================================================== */
/* SVG                                                                        */
/* ========================================================================== */

const poly = (pts) => `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z`;

export function renderSVG(scene, src = '') {
  const { theme: T, W, H, k, M, bands, waterY, berg, header } = scene;
  const o = [];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" class="iceberg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family='${scene.font}'>`);
  o.push(`<metadata id="iceberg-source" data-generator="iceberg-anything ${VERSION}"><![CDATA[${String(src).replace(/]]>/g, ']]]]><![CDATA[>')}]]></metadata>`);
  o.push('<defs>');
  o.push(`<linearGradient id="ib-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.sky[0]}"/><stop offset="1" stop-color="${T.sky[1]}"/></linearGradient>`);
  o.push(`<linearGradient id="ib-tip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.ice}"/><stop offset="1" stop-color="${mix(T.ice, T.iceShade, 0.45)}"/></linearGradient>`);
  o.push(`<linearGradient id="ib-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="${T.bodyOpacity * 1.5}"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="${T.bodyOpacity * 0.55}"/></linearGradient>`);
  o.push('</defs>');
  o.push(`<style>.iceberg .it{cursor:default}.iceberg .it.has-note{cursor:pointer}.iceberg .lbl{font-weight:700}</style>`);

  // sky and water
  o.push(`<rect x="0" y="0" width="${W}" height="${r1(waterY)}" fill="url(#ib-sky)"/>`);
  if (T.stars) {
    const rand = rng(hashString(scene.doc.title || 'stars'));
    for (let i = 0; i < 90; i++) {
      const sx = rand() * W, sy = rand() * (waterY - 20 * k);
      // keep the stars away from the tier labels and the title
      if (sx < scene.areaX0 - 8 * k || (sy < scene.headBottom && sx < M + 40 * k + Math.max(...header.titleLines.map((l) => textWidth(l, header.TFS, true)), ...header.subLines.map((l) => textWidth(l, header.SFS)), 0))) continue;
      o.push(`<circle cx="${r1(sx)}" cy="${r1(sy)}" r="${r1((0.6 + rand() * 1.1) * k)}" fill="#FFFFFF" opacity="${(0.25 + rand() * 0.5).toFixed(2)}"/>`);
    }
  }
  for (const b of bands) if (!b.above) o.push(`<rect x="0" y="${r1(b.y)}" width="${W}" height="${r1(b.h + 0.5)}" fill="${b.color}"/>`);

  // the body below the water, then the tip
  o.push(`<path d="${poly(berg.body)}" fill="url(#ib-body)" stroke="#FFFFFF" stroke-opacity="${(T.bodyOpacity * 1.6).toFixed(2)}" stroke-width="${r1(1.5 * k)}" stroke-linejoin="round"/>`);
  o.push(`<path d="${poly(berg.bodyShade)}" fill="#000000" fill-opacity="0.07"/>`);
  o.push(`<path d="${poly(berg.tip)}" fill="url(#ib-tip)" stroke="${T.iceEdge}" stroke-width="${r1(1.6 * k)}" stroke-linejoin="round"/>`);
  o.push(`<path d="${poly(berg.tipShade)}" fill="${T.iceShade}" fill-opacity="0.85"/>`);

  // waterline: a gentle wave across the page
  const amp = 3.2 * k, per = 52 * k;
  let wave = `M0 ${r1(waterY)} Q${r1(per / 4)} ${r1(waterY - amp)} ${r1(per / 2)} ${r1(waterY)}`;
  for (let x = per; x <= W + per; x += per / 2) wave += ` T${r1(x)} ${r1(waterY)}`;
  o.push(`<path d="${wave}" fill="none" stroke="#FFFFFF" stroke-width="${r1(2.4 * k)}" stroke-opacity=".95" stroke-linecap="round"/>`);

  // tier dividers and labels
  bands.forEach((b, i) => {
    if (!b.tier) return; // the plain strip of sea under an iceberg that is all tip
    const textColor = b.dark ? T.light : T.ink;
    const muted = b.dark ? T.lightMuted : T.muted;
    if (i > 0 && i !== scene.waterline) {
      o.push(`<line x1="0" y1="${r1(b.y)}" x2="${W}" y2="${r1(b.y)}" stroke="${b.dark ? '#FFFFFF' : T.ink}" stroke-opacity="${b.above ? 0.12 : 0.1}" stroke-width="${r1(1 * k)}"${b.above ? ` stroke-dasharray="${r1(5 * k)} ${r1(6 * k)}"` : ''}/>`);
    }
    let ty = b.y + 28 * k;
    if (scene.showLevels) {
      o.push(`<text x="${r1(M)}" y="${r1(ty)}" font-size="${r1(scene.TAGFS)}" font-weight="700"${scene.lang === 'zh' ? '' : ` letter-spacing="${r1(1.2 * k)}"`} fill="${muted}">${esc(scene.ui.level(i + 1))}</text>`);
      ty += scene.TAGFS * 1.9;
    }
    b.nameLines.forEach((l, j) => o.push(`<text x="${r1(M)}" y="${r1(ty + j * scene.LFS * 1.2)}" font-size="${r1(scene.LFS)}" font-weight="700" fill="${textColor}">${esc(l)}</text>`));
    ty += (b.nameLines.length - 1) * scene.LFS * 1.2 + scene.DFS * 1.5;
    b.descLines.forEach((l, j) => o.push(`<text x="${r1(M)}" y="${r1(ty + j * scene.DFS * 1.35)}" font-size="${r1(scene.DFS)}" fill="${muted}">${esc(l)}</text>`));
  });

  // items
  o.push('<g class="items">');
  for (const p of scene.placed) {
    const { it } = p;
    const tip = it.note ? `${it.label.replace(/\n/g, ' ')}${scene.lang === 'zh' ? labelSep(it.label, 'zh') : ': '}${it.note}` : it.label.replace(/\n/g, ' ');
    o.push(`<g class="it${it.note ? ' has-note' : ''}" data-i="${p.num - 1}"><title>${esc(tip)}</title>`);
    p.lines.forEach((l, j) => {
      const tx = p.x, ty = p.y + j * scene.LH;
      o.push(`<text class="lbl" x="${r1(tx)}" y="${r1(ty)}" font-size="${r1(p.fs)}" fill="${p.textColor}" stroke="${p.halo}" stroke-width="${r1(4.5 * k)}" stroke-linejoin="round" paint-order="stroke">${esc(l)}</text>`);
    });
    if (p.prefix) o.push(`<text x="${r1(p.x - 5 * k)}" y="${r1(p.y)}" font-size="${r1(p.fs * 0.72)}" font-weight="700" text-anchor="end" fill="${p.textColor}" opacity=".7" stroke="${p.halo}" stroke-width="${r1(3 * k)}" paint-order="stroke">${esc(p.prefix)}</text>`);
    o.push('</g>');
  }
  o.push('</g>');

  // title
  const tf = scene.titleFont;
  header.titleLines.forEach((l, i) => o.push(`<text x="${r1(M)}" y="${r1(header.titleY + i * header.TFS * 1.12)}" font-family='${tf}' font-size="${r1(header.TFS)}" font-weight="800" fill="${T.titleInk}" letter-spacing="${r1(-0.4 * k)}">${esc(l)}</text>`));
  header.subLines.forEach((l, i) => o.push(`<text x="${r1(M)}" y="${r1(header.subY + i * header.SFS * 1.4)}" font-size="${r1(header.SFS)}" fill="${T.stars ? T.lightMuted : T.muted}">${esc(l)}</text>`));

  // footer, in the abyss
  const last = bands[bands.length - 1];
  const fy = scene.bottomY - 24 * k;
  const footColor = last.dark ? T.lightMuted : T.muted;
  scene.footLines.forEach((l, i) => o.push(`<text x="${r1(M)}" y="${r1(fy - (scene.footLines.length - 1 - i) * 13 * k * 1.4)}" font-size="${r1(13 * k)}" fill="${footColor}">${esc(l)}</text>`));
  if (scene.credit) o.push(`<text x="${r1(W - M)}" y="${r1(fy)}" font-size="${r1(13 * k)}" fill="${footColor}" text-anchor="end">${esc(scene.ui.credit)}</text>`);

  // explained list
  const E = scene.explainBlock;
  if (E) {
    const bg = T.water[T.water.length - 1];
    o.push(`<rect x="0" y="${r1(E.y)}" width="${W}" height="${r1(E.h + 1)}" fill="${bg}"/>`);
    o.push(`<line x1="${r1(M)}" y1="${r1(E.y + 1)}" x2="${r1(W - M)}" y2="${r1(E.y + 1)}" stroke="#FFFFFF" stroke-opacity=".15"/>`);
    o.push(`<text x="${r1(M)}" y="${r1(E.y + 42 * k)}" font-size="${r1(22 * k)}" font-weight="800" fill="${T.light}">${esc(scene.ui.explained)}</text>`);
    E.cols.forEach((col, ci) => {
      let yy = E.y + E.headH + 14 * k;
      const x0 = M + ci * (E.colW + E.colGap);
      for (const e of col) {
        if (e.head) {
          yy += 6 * k;
          e.lines.forEach((l, j) => o.push(`<text x="${r1(x0)}" y="${r1(yy + j * E.EFS * 1.3)}" font-size="${r1(E.EFS * 1.08)}" font-weight="800" fill="${T.lightMuted}" letter-spacing="${r1(0.4 * k)}">${esc(l)}</text>`));
          yy += e.h - 6 * k;
          continue;
        }
        o.push(`<text x="${r1(x0)}" y="${r1(yy)}" font-size="${r1(E.EFS * 0.86)}" font-weight="700" fill="${T.lightMuted}">${e.n}</text>`);
        // bold label, plain explanation, muted source
        e.segs.forEach((line, j) => {
          const body = line.map(([st, x]) => (st === 'b' ? `<tspan font-weight="700">${esc(x)}</tspan>` : st === 'm' ? `<tspan fill="${T.lightMuted}">${esc(x)}</tspan>` : esc(x))).join('');
          // a full-width opening mark is drawn in the right half of its box: pull the line back by half a character
          const pull = scene.lang === 'zh' && '（《「『【〔“‘'.includes(line[0]?.[1]?.[0]) ? E.EFS * 0.5 : 0;
          o.push(`<text x="${r1(x0 + 30 * k - pull)}" y="${r1(yy + j * E.EFS * 1.4)}" font-size="${r1(E.EFS)}" fill="${T.light}" xml:space="preserve">${body}</text>`);
        });
        yy += e.h;
      }
    });
  }
  o.push('</svg>');
  return o.join('\n');
}

/* ========================================================================== */
/* HTML                                                                       */
/* ========================================================================== */

export function renderHTML(scene, rawSvg) {
  const { theme: T, doc, lang } = scene;
  // the embedded source goes in as escaped text rather than CDATA, so nothing in it can look like markup
  const svg = rawSvg.replace(/<metadata([^>]*)><!\[CDATA\[([\s\S]*?)\]\]><\/metadata>/, (m, attrs, body) => `<metadata${attrs}>${esc(body.replace(/\]\]\]\]><!\[CDATA\[>/g, ']]>'))}</metadata>`);
  const zh = lang === 'zh';
  const ui = zh
    ? { lang: 'zh-CN', hint: '点击条目看解释 · ← → 切换', close: '关闭', source: '来源：', paren: ['（', '）'], explained: '逐条解释', level: (n) => `第 ${n} 层`, made: '用 iceberg-anything 绘制 · 开源免费，万物皆可画成冰山图',
      summary: (n, m, all, short) => `共 ${n} 条，分 ${m} 层${short ? '' : '，从人人都知道排到几乎没人知道'}${all ? '，每一条都有解释' : ''}。` }
    : { lang: 'en', hint: 'Click an item to read about it · ← → to step through', close: 'Close', source: 'Source: ', paren: [' (', ')'], explained: 'Explained', level: (n) => `Level ${n}`, made: 'Made with iceberg-anything, a free, open-source iceberg chart maker',
      summary: (n, m, all, short) => `${n} items in ${m} tiers${short ? '' : ', from what everyone knows to what almost nobody does'}${all ? ', each one explained' : ''}.` };
  // for search results and link previews: the subtitle, then what the page holds
  const sub = (doc.subtitle || '').replace(/\n/g, ' ').trim();
  const summary = ui.summary(doc.items.length, doc.tiers.filter((t) => t.items.length).length, doc.items.every((it) => it.note), !!sub);
  const description = sub ? `${sub}${/[.!?。！？]$/.test(sub) ? '' : zh ? '。' : '.'}${zh ? '' : ' '}${summary}` : summary;
  // every explanation as plain text under the poster (readable on a phone, searchable, copyable),
  // unless --explain already printed them into the picture
  const isUrl = (u) => /^https?:\/\/\S+$/.test(u);
  const list = scene.explain ? '' : `<section class="list" aria-label="${ui.explained}"><h2>${ui.explained}</h2>${doc.tiers.filter((t) => t.items.length).map((t) => `<h3>${esc(t.name)}</h3>${t.items.map((it) => {
    const n = doc.items.indexOf(it) + 1;
    const src = !it.source ? '' : isUrl(it.source)
      ? `${zh ? '' : ' '}<a href="${esc(it.source)}" target="_blank" rel="noopener">${esc(it.sourceTitle || it.source.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>`
      : `<span class="src">${ui.paren[0]}${esc(it.source)}${ui.paren[1]}</span>`;
    return `<p><span class="n">${n}</span><b>${esc(it.label.replace(/\n/g, ' '))}</b>${it.note ? `${labelSep(it.label, lang)}${esc(it.note)}` : ''}${src}</p>`;
  }).join('')}`).join('')}</section>`;
  const items = doc.items.map((it) => ({ label: it.label.replace(/\n/g, ' '), note: it.note, source: it.source, sourceTitle: it.sourceTitle, tier: it.tier }));
  const tiers = doc.tiers.map((t) => t.name);
  const data = JSON.stringify({ items, tiers }).replace(/</g, '\\u003c');
  const bg = T.water[T.water.length - 1];
  return `<!doctype html>
<html lang="${ui.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title || 'Iceberg')}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(doc.title || 'Iceberg')}">
<meta property="og:description" content="${esc(description)}">
<meta name="twitter:card" content="summary">
<meta name="generator" content="iceberg-anything ${VERSION}">
<style>
  html,body{margin:0;background:${bg};color:${T.light};font-family:${scene.font};}
  main{max-width:${scene.W}px;margin:0 auto;}
  main svg{display:block;width:100%;height:auto;}
  .iceberg .it.has-note:hover .lbl,.iceberg .it.on .lbl{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px;}
  .panel{position:fixed;right:20px;bottom:20px;width:min(380px,calc(100vw - 40px));max-height:60vh;overflow:auto;background:#FFFFFF;color:${T.ink};border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.35);padding:18px 20px 16px;display:none;z-index:3;}
  .panel.open{display:block;}
  .panel .lv{font:700 11px/1.2 ${scene.font};letter-spacing:.08em;text-transform:uppercase;color:${T.muted};}
  .panel h2{font:800 21px/1.25 ${scene.font};margin:6px 0 8px;}
  .panel p{font:15px/1.55 ${scene.font};margin:0 0 10px;}
  .panel a{color:#1F6FB2;overflow-wrap:anywhere;font-size:13px;}
  .panel .x{position:absolute;right:10px;top:8px;border:0;background:none;font-size:22px;line-height:1;color:${T.muted};cursor:pointer;padding:6px;}
  .top{max-width:${scene.W}px;margin:0 auto;box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:10px 16px;}
  .top .hint{flex:1;font-size:12px;color:${T.lightMuted};}
  .bar{display:flex;gap:8px;}
  .bar button{font:600 12px/1 ${scene.font};padding:9px 12px;border-radius:8px;border:1px solid rgba(255,255,255,.35);background:rgba(10,20,35,.75);color:#FFFFFF;cursor:pointer;backdrop-filter:blur(6px);}
  .panel.top{top:16px;bottom:auto;}
  .panel.left{left:20px;right:auto;}
  .list{max-width:${scene.W}px;margin:0 auto;padding:8px 48px 96px;box-sizing:border-box;columns:2 380px;column-gap:44px;}
  .list h2{column-span:all;font:800 22px/1.2 ${scene.font};margin:24px 0 6px;}
  .list h3{font:800 13px/1.3 ${scene.font};letter-spacing:.05em;color:${T.lightMuted};margin:16px 0 8px;break-after:avoid;}
  .list p{font:14px/1.5 ${scene.font};margin:0 0 9px;padding-left:30px;text-indent:-30px;break-inside:avoid;}
  .list .n{display:inline-block;width:30px;text-indent:0;font-size:12px;font-weight:700;color:${T.lightMuted};}
  .list a,.list .src{color:${T.lightMuted};}
  .list a{overflow-wrap:anywhere;}
  @media (max-width:640px){.panel{bottom:12px;right:12px;width:calc(100vw - 24px);}.list{padding:4px 16px 40px;}}
  .list{padding-bottom:48px;}
  .made{max-width:${scene.W}px;margin:0 auto;padding:0 48px 40px;box-sizing:border-box;font-size:12px;color:${T.lightMuted};}
  .made a{color:inherit;}
  @media (max-width:640px){.made{padding:0 16px 32px;}}
</style>
</head>
<body>
<header class="top"><span class="hint">${ui.hint}</span><span class="bar"><button id="dl-svg">SVG</button><button id="dl-png">PNG</button></span></header>
<main id="stage">${svg}</main>
${list}
${scene.credit ? `<footer class="made"><a href="https://github.com/zszdsze/iceberg-anything">${esc(ui.made)}</a></footer>` : ''}
<div class="panel" id="panel" role="dialog" aria-live="polite"><button class="x" id="close" aria-label="${ui.close}">×</button><div class="lv" id="lv"></div><h2 id="ttl"></h2><p id="note"></p><a id="src" target="_blank" rel="noopener"></a></div>
<script>
(() => {
  const DATA = ${data};
  const svg = document.querySelector('#stage svg');
  const panel = document.getElementById('panel');
  let cur = -1;
  const level = ${zh ? '(n) => `第 ${n} 层`' : '(n) => `Level ${n}`'};
  // the panel sits bottom right; when that would cover the item, it moves to another corner
  const place = (g) => {
    panel.classList.remove('top', 'left');
    if (!g) return;
    const r = g.getBoundingClientRect();
    const covers = () => { const p = panel.getBoundingClientRect(); return r.left < p.right && r.right > p.left && r.top < p.bottom && r.bottom > p.top; };
    for (const c of [[], ['top'], ['left'], ['top', 'left']]) {
      panel.classList.remove('top', 'left');
      panel.classList.add(...c);
      if (!covers()) return;
    }
    panel.classList.remove('top', 'left');
    if (r.top + r.height / 2 > innerHeight / 2) panel.classList.add('top');
  };
  const show = (i, step) => {
    const it = DATA.items[i];
    if (!it) return;
    svg.querySelectorAll('.it.on').forEach((g) => g.classList.remove('on'));
    const g = svg.querySelector('.it[data-i="' + i + '"]');
    if (g) { g.classList.add('on'); if (step) g.scrollIntoView({ block: 'nearest' }); }
    cur = i;
    document.getElementById('lv').textContent = level(it.tier + 1) + ' · ' + DATA.tiers[it.tier];
    document.getElementById('ttl').textContent = it.label;
    document.getElementById('note').textContent = it.note || '';
    const a = document.getElementById('src');
    const url = /^https?:\/\//.test(it.source || '');
    if (it.source) { a.textContent = '${ui.source}' + (it.sourceTitle || it.source); a.href = url ? it.source : '#'; a.style.display = url ? '' : 'none'; if (!url) { document.getElementById('note').textContent += '${ui.paren[0]}${ui.source}' + it.source + '${ui.paren[1]}'; } }
    else a.style.display = 'none';
    panel.classList.add('open');
    place(g);
  };
  const hide = () => { panel.classList.remove('open'); svg.querySelectorAll('.it.on').forEach((g) => g.classList.remove('on')); cur = -1; };
  svg.addEventListener('click', (e) => { const g = e.target.closest('.it'); if (g) show(Number(g.dataset.i)); });
  document.getElementById('close').onclick = hide;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(Math.min(DATA.items.length - 1, cur + 1), true); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(Math.max(0, cur - 1), true); }
  });
  const name = (document.title || 'iceberg').replace(/[\\\\/:*?"<>|]+/g, '').trim() || 'iceberg';
  const save = (blob, ext) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name + '.' + ext; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const raw = () => { const c = svg.cloneNode(true); c.querySelectorAll('.on').forEach((g) => g.classList.remove('on')); c.setAttribute('width', ${scene.W}); c.setAttribute('height', ${scene.H}); return new XMLSerializer().serializeToString(c); };
  document.getElementById('dl-svg').onclick = () => save(new Blob([raw()], { type: 'image/svg+xml' }), 'svg');
  document.getElementById('dl-png').onclick = () => {
    const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'); c.width = ${scene.W} * 2; c.height = ${scene.H} * 2; const x = c.getContext('2d'); x.scale(2, 2); x.drawImage(img, 0, 0); c.toBlob((b) => save(b, 'png')); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(raw());
  };
  document.documentElement.dataset.ready = '1';
})();
</script>
</body>
</html>
`;
}

/* ========================================================================== */
/* One call                                                                   */
/* ========================================================================== */

// diagnostics in line order; the ones about the whole file come last
const byLine = (list) => list.map((d, i) => [d, i]).sort(([a, i], [b, j]) => (a.line ?? Infinity) - (b.line ?? Infinity) || i - j).map(([d]) => d);

export function compile(src, opts = {}) {
  const doc = parse(src);
  const errors = doc.diagnostics.filter((d) => d.level === 'error');
  if (errors.length) return { ok: false, diagnostics: byLine(doc.diagnostics), svg: '', scene: null, stats: null };
  wideMarks = docLang(doc) === 'zh';
  let scene, svg;
  try {
    scene = layout(doc, opts);
    svg = renderSVG(scene, src);
  } finally { wideMarks = false; }
  const diagnostics = byLine([...doc.diagnostics, ...scene.diagnostics]);
  const stats = {
    tiers: scene.bands.filter((b) => b.tier).length, items: doc.items.length, waterline: scene.waterline,
    rows: scene.bands.filter((b) => b.tier).map((b) => b.rows.length), size: { width: scene.W, height: scene.H },
  };
  return { ok: true, diagnostics, svg, scene, stats };
}
