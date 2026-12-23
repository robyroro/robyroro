/**
 * What every drawing in the README is made of: commas, outlined text and motion.
 *
 * GitHub shows a README drawing as an image, so there is no CSS from outside, no script
 * and no font. Motion is SMIL: only translate, scale, rotate and opacity, which stay
 * smooth in Chrome and in Safari (animateMotion drops to 6 frames a second there).
 * Each element carries its finished position in its own attributes, so a reader that
 * does not animate still sees a complete picture.
 */
import { readFileSync } from 'node:fs';

export const LAKE = '#a9d2dc', PAPER = '#fff', INK = '#000', RED = '#e4002b', DEEP = '#0e4b4f', PINK = '#f4bcc4', LOST = '#ff8578', FAINT = '#5c8a8d';

const glyphs = JSON.parse(readFileSync(new URL('./data/glyphs.json', import.meta.url), 'utf8'));

/** Shortest way to write a number. */
export const n = (value, digits = 1) => {
  const s = String(+(+value).toFixed(digits));
  return s.startsWith('0.') ? s.slice(1) : s.startsWith('-0.') ? '-' + s.slice(2) : s;
};
export const pair = (x, y, digits = 1) => { const b = n(y, digits); return n(x, digits) + (b[0] === '-' ? '' : ' ') + b; };
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** The same numbers on every run, so a rebuilt drawing changes only when the data does. */
export const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const count = (v) => v.toLocaleString('en-US');

/* ------------------------------------------------------------------ comma */

/** The comma of the site, 100 × 156, with its optical centre at 0,0. */
export const COMMA = 'M0-60C-28-60-50-39-50-12c0 25 19 45 44 45 5 0 9-1 13-2-5 20-19 37-42 49-5 3-6 7-4 11 2 5 7 6 13 3 47-24 76-64 76-107C50-42 29-60 0-60Z';
/** Four curves instead of nine, for commas too small to show the difference. */
export const GRAIN = 'M0-60C-28-60-50-39-50-12-50 13-31 33-6 33-1 33 3 32 7 31 2 51-12 68-35 80L-28 95C21 70 50 30 50-13 50-42 29-60 0-60Z';
export const place = (x, y, s) => `translate(${pair(x, y)})scale(${n(s / 156, 4)})`;
export const comma = (x, y, s, inner = '', more = '', d = COMMA) => `<path${more} transform="${place(x, y, s)}" d="${d}"${inner ? `>${inner}</path>` : '/>'}`;

/** Many still commas of one size as a single shape. */
export function commas(list, s, digits = 1) {
  const k = s / 156, r = (v) => n(v * k, 2);
  const c = (...v) => v.map((q, i) => { const t = r(q); return i && t[0] !== '-' ? ' ' + t : t; }).join('');
  const body = `c${c(-28, 0, -50, 21, -50, 48, 0, 25, 19, 45, 44, 45, 5, 0, 9, -1, 13, -2, -5, 20, -19, 37, -42, 49, -5, 3, -6, 7, -4, 11, 2, 5, 7, 6, 13, 3, 47, -24, 76, -64, 76, -107, 0, -30, -21, -48, -50, -48)}z`;
  return list.map(([x, y]) => `M${pair(x, y - 60 * k, digits)}${body}`).join('');
}

/* ------------------------------------------------------------------- text */

/** Glyph positions in thousandths of the type size, with kerning. */
export function layout(text, font, track = 0) {
  const f = glyphs[font], out = [];
  let x = 0, last = '';
  for (const c of text) {
    const g = f.g[c];
    if (!g) throw new Error(`No outline for "${c}" in ${font}`);
    if (last) x += (f.k[last + c] ?? 0) + track;
    out.push({ c, x, w: g[0], d: g[1] });
    x += g[0];
    last = c;
  }
  return { w: x, glyphs: out };
}
export const measure = (text, font, size, track) => layout(text, font, track).w * size / 1000;
export const capHeight = (font, size) => glyphs[font].cap * size / 1000;
export const xHeight = (font, size) => glyphs[font].x * size / 1000;
export const shift = (d, dx, dy = 0) => d.replace(/M(-?\d+) ?(-?\d+)/g, (_, x, y) => { const b = Math.round(+y + dy); return `M${Math.round(+x + dx)}${b < 0 ? '' : ' '}${b}`; });

/** `*bold*` inside a sentence. Returns words as runs of [font, text]. */
function words(text, font, strong) {
  const list = [[]];
  let on = false;
  for (const piece of text.split(/(\*|\s+)/)) {
    if (piece === '*') on = !on;
    else if (/^\s+$/.test(piece)) list.push([]);
    else if (piece) list.at(-1).push([on ? strong : font, piece]);
  }
  return list.filter((w) => w.length);
}
const wordWidth = (word, track) => word.reduce((sum, [f, t]) => sum + layout(t, f, track).w + track, 0);

export function wrap(text, { font = 'text', strong = 'bold', size, width = Infinity, balance = false, track = 0 }) {
  const list = words(text, font, strong), space = layout(' ', font).w + track, sizes = list.map((w) => wordWidth(w, track));
  const fill = (limit) => {
    const lines = [[]];
    let x = 0;
    list.forEach((w, i) => {
      if (lines.at(-1).length && x + space + sizes[i] > limit) { lines.push([]); x = 0; }
      x += (lines.at(-1).length ? space : 0) + sizes[i];
      lines.at(-1).push(w);
    });
    return lines;
  };
  let limit = width * 1000 / size;
  if (balance && Number.isFinite(limit)) {
    const rows = fill(limit).length;
    let lo = limit / 3, hi = limit;
    for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (fill(mid).length > rows) lo = mid; else hi = mid; }
    limit = hi;
  }
  return fill(limit);
}

/**
 * One or more lines of text as a single shape. `y` is the baseline of the first line.
 * Returns the markup; `.height` and `.lines` are on the function that measured it.
 */
export function text(string, { x = 0, y = 0, size, font = 'text', strong = 'bold', fill = '', width, leading = 1.36, anchor = 'start', track = 0, balance = false, inner = '', more = '' }) {
  const lines = (Array.isArray(string) ? string : [string]).flatMap((s) => wrap(s, { font, strong, size, width, balance, track }));
  const space = layout(' ', font).w + track;
  let d = '';
  lines.forEach((line, row) => {
    const w = line.reduce((sum, word) => sum + wordWidth(word, track), 0) + space * (line.length - 1);
    let at = anchor === 'middle' ? -w / 2 : anchor === 'end' ? -w : 0;
    line.forEach((word, i) => {
      if (i) at += space;
      for (const [f, t] of word) {
        const l = layout(t, f, track);
        for (const g of l.glyphs) if (g.d) d += shift(g.d, at + g.x, row * leading * 1000);
        at += l.w + track;
      }
    });
  });
  return `<path${fill ? ` fill="${fill}"` : ''}${more} transform="translate(${pair(x, y)})scale(${n(size / 1000, 4)})" d="${d}"${inner ? `>${inner}</path>` : '/>'}`;
}
export const lineCount = (string, options) => (Array.isArray(string) ? string : [string]).flatMap((s) => wrap(s, options)).length;

/* ----------------------------------------------------------------- motion */

/**
 * One clock per drawing (`<set id="m">`, see drawing()) and short movements tied to it.
 * An animation that runs for the whole loop costs time even while nothing moves: with
 * 2,131 commas that was half a processor. Tied to the clock, a pause costs nothing.
 */
export const at = (t) => `m.begin+${n(t, 2)}`;

/** Named curves. A value cannot overshoot inside one curve: add a key for that. */
const CURVES = { in: [.5, 0, .9, .5], fall: [.45, 0, .85, .55], out: [.15, .6, .3, 1], soft: [.45, 0, .25, 1], io: [.6, 0, .4, 1], rise: [.2, .7, .4, 1] };
const curve = (c) => (Array.isArray(c) ? c : CURVES[c] ?? [0, 0, 1, 1]).map((v) => n(v, 2)).join(' ');

/**
 * begin: seconds after the start of every loop, or a ready made SMIL time.
 * keys: [seconds, value, curve into this key], or bare values when they are evenly spaced.
 * keep: the last value stays until something newer starts. Otherwise the element goes back.
 */
function timing(begin, keys, write, { keep = true, first = false } = {}) {
  const when = typeof begin === 'string' ? begin : first ? n(begin, 2) : [].concat(begin).map(at).join(';');
  if (keys.even) return ` begin="${when}" dur="${n(keys.even, 2)}"${keep ? ' fill="freeze"' : ''} values="${keys.map(write).join(';')}"/>`;
  const k = keys.map(([t, v, c]) => [t, write(v), c]), T = k.at(-1)[0];
  if (k[0][0] > 0) k.unshift([0, k[0][1]]);
  const spaced = k.every((q, i) => Math.abs(q[0] / T - i / (k.length - 1)) < 5e-4), curved = k.slice(1).some((q) => q[2]);
  return ` begin="${when}" dur="${n(T, 2)}"${keep ? ' fill="freeze"' : ''} values="${k.map((q) => q[1]).join(';')}"${spaced ? '' : ` keyTimes="${k.map((q) => n(q[0] / T, 3)).join(';')}"`}${curved ? ` calcMode="spline" keySplines="${k.slice(1).map((q) => curve(q[2])).join(';')}"` : ''}/>`;
}
/** Evenly spaced values over `seconds`. */
export const even = (seconds, values) => Object.assign([...values], { even: seconds });

const transform = (type, write) => (begin, keys, o = {}) => `<animateTransform attributeName="transform" type="${type}"${o.sum ? ' additive="sum"' : ''}${timing(begin, keys, (v) => write(v, o.digits), o)}`;
export const move = transform('translate', ([x, y], digits = 1) => pair(x, y, digits));
export const grow = transform('scale', (v, digits = 3) => (Array.isArray(v) ? pair(v[0], v[1], digits) : n(v, digits)));
export const turn = transform('rotate', (v, digits = 1) => (Array.isArray(v) ? v.map((q) => n(q, digits)).join(' ') : n(v, digits)));
export const vary = (attribute, begin, keys, o = {}) => `<animate attributeName="${attribute}"${timing(begin, keys, (v) => (typeof v === 'number' ? n(v, o.digits ?? 1) : v), o)}`;
export const fade = (begin, keys, o) => vary('opacity', begin, keys, { digits: 2, ...o });
/** Hidden for the first `seconds` after loading. */
export const wait = (seconds) => `<set attributeName="display" to="none" begin="0" dur="${n(seconds, 2)}"/>`;

/** A thrown thing: from p to q over a highest point, evenly spaced in time. */
export function arc(p, q, top, steps = 8) {
  const a = Math.sqrt(Math.max(1, p[1] - top)), b = Math.sqrt(Math.max(1, q[1] - top)), peak = a / (a + b), g = (a / peak) ** 2;
  return Array.from({ length: steps + 1 }, (_, i) => { const t = i / steps; return i === 0 ? p : i === steps ? q : [lerp(p[0], q[0], t), top + g * (t - peak) ** 2]; });
}

/**
 * A number that rolls like a counter. Every digit is a strip behind a window, so the
 * figures keep one width even in Besley. changes: [begin, seconds, new value], the last
 * one being the way back to `from`. `shows` is the value of the still picture.
 */
let windows = 0;
export function roll(from, changes, { x, y, size, shows = from, fill = '', anchor = 'start', font = 'title', turns = 1 }) {
  const f = glyphs[font], wide = Math.max(...'0123456789'.split('').map((c) => f.g[c][0])) - 12, high = 1020, k = size / 1000;
  const digits = String(Math.max(from, ...changes.map((c) => c[2]))).length, digit = (v, p) => Math.floor(v / 10 ** p) % 10;
  const left = anchor === 'middle' ? -digits * wide / 2 : anchor === 'end' ? -digits * wide : 0, id = `w${windows++}`;
  let out = `<clipPath id="${id}"><path d="M${left - 20}-${f.cap + 110}h${digits * wide + 40}v${f.cap + 220}h-${digits * wide + 40}z"/></clipPath>`;
  for (let p = 0; p < digits; p++) {
    let at0 = digit(from, p), value = from;
    const first = at0, stops = [];
    changes.forEach(([begin, seconds, to], i) => {
      const last = i === changes.length - 1, way = Math.sign(to - value) || 1;
      let next = last ? first : at0;
      if (!last) { while (((next % 10) + 10) % 10 !== digit(to, p)) next += way; if (p < digits - 1 || digits < 3) next += way * 10 * Math.max(0, digits - 1 - p - (digits < 3 ? 1 : 0)) * turns; }
      stops.push([begin, seconds, at0, next, to]);
      at0 = next; value = to;
    });
    const rest = stops.find((s) => s[4] === shows)?.[3] ?? first, seen = stops.flatMap((s) => [s[2], s[3]]), lo = Math.min(...seen), hi = Math.max(...seen);
    let d = '';
    for (let i = lo; i <= hi; i++) { const c = String(((i % 10) + 10) % 10), g = f.g[c]; d += shift(g[1], (wide - g[0]) / 2, -i * high); }
    const col = left + (digits - 1 - p) * wide;
    out += `<path transform="translate(${pair(col, rest * high, 0)})" d="${d}">${first === rest ? '' : move(0, even(.01, [[col, first * high], [col, first * high]]), { digits: 0 })}${stops.map(([begin, seconds, a, b]) => (a === b ? '' : move(begin, [[0, [col, a * high]], [seconds, [col, b * high], 'soft']], { digits: 0 }))).join('')}</path>`;
  }
  return `<g${fill ? ` fill="${fill}"` : ''} transform="translate(${pair(x, y)})scale(${n(k, 4)})"><g clip-path="url(#${id})">${out}</g></g>`;
}
/** Width of a rolling number, for the words beside it. */
export const rollWidth = (digits, size, font = 'title') => (Math.max(...'0123456789'.split('').map((c) => glyphs[font].g[c][0])) - 12) * digits * size / 1000;

/* ---------------------------------------------------------------- drawing */

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** A finished image that repeats every `loop` seconds. `still` drops the motion and leaves the composition. */
export function drawing({ w, h, title, field, loop, still = false }, body) {
  windows = 0;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${escape(title)}</title>${loop ? `<g><set id="m" attributeName="opacity" to="1" begin="0;m.end" dur="${n(loop, 2)}"/></g>` : ''}${field ? `<path fill="${field}" d="M0 0h${w}v${h}H0z"/>` : ''}${body}</svg>`;
  if (still) svg = svg.replace(/<(animate(Transform)?|set)\b[^>]*\/>/g, '').replace(/<g><\/g>/g, '').replace(/><\/path>/g, '/>');
  return svg + '\n';
}
