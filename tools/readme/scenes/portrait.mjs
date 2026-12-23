/**
 * The header: a portrait printed from one comma per GitHub contribution, which then
 * writes out the year. Every month is a paragraph, every day a word.
 */
import { inflateSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { COMMA, GRAIN, INK, LAKE, PAPER, RED, capHeight, comma, count, drawing, even, fade, grow, layout, measure, move, n, pair, random, shift, text, turn, wait } from '../svg.mjs';

const source = JSON.parse(readFileSync(new URL('../data/portrait.json', import.meta.url), 'utf8'));
const grid = (s) => inflateSync(Buffer.from(s, 'base64'));
const light = grid(source.light), alpha = grid(source.alpha), W = source.width, H = source.height;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** The darker the photo, the larger the comma. `pitch` in pixels of the source grid. */
function halftone(pitch) {
  const reach = Math.max(1, Math.round(pitch / 2.6)), a = 18 * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a), span = Math.ceil(Math.hypot(W, H) / pitch), out = [];
  for (let j = -span; j <= span; j++) for (let i = -span; i <= span; i++) {
    const u = (i + (j & 1) * .5) * pitch, v = j * pitch * .866, x = W / 2 + u * cos - v * sin, y = H / 2 + u * sin + v * cos;
    if (x < 0 || y < 0 || x > W || y > H) continue;
    const cx = Math.round(x), cy = Math.round(y);
    let l = 0, q = 0, seen = 0;
    for (let b = -reach; b <= reach; b++) for (let c = -reach; c <= reach; c++) {
      seen++;
      const px = cx + c, py = cy + b;
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      const o = py * W + px, z = alpha[o] / 255;
      l += light[o] / 255 * z;
      q += z;
    }
    if (q / seen < .5) continue;
    const s = Math.sqrt(Math.max(0, (1 - l / q - .05) / .95) ** .9) * pitch * 1.42;
    if (s >= pitch * .2) out.push([x, y, s]);
  }
  return out;
}

/** Exactly `total` commas: search the pitch, then drop the faintest few. */
export function print(total) {
  let lo = 1.2, hi = 60, best = halftone(lo);
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2, m = halftone(mid);
    if (m.length >= total) { lo = mid; if (m.length <= best.length) best = m; } else hi = mid;
  }
  const faint = [...best].sort((p, q) => p[2] - q[2]).slice(0, best.length - total);
  const drop = new Set(faint);
  return best.filter((m) => !drop.has(m));
}

/** The year as text. Finds the largest commas with which every month fits. */
function write(days, box) {
  const months = [];
  for (const [date, amount, marks] of days) {
    const key = date.slice(0, 7);
    if (months.at(-1)?.key !== key) months.push({ key, days: [], total: 0 });
    if (marks) months.at(-1).days.push(marks);
    months.at(-1).total += amount;
  }
  const active = months.filter((m) => m.total);
  const set = (a) => {
    const leading = a * 1.72, columns = Math.floor(box.w / a), marks = [], heads = [], gap = box.head ?? box.gap * leading;
    let row = 0;
    active.forEach((m, k) => {
      const y = box.y + row * leading + k * gap;
      heads.push({ ...m, y, first: marks.length });
      let at = 0;
      for (const d of m.days) {
        // a short word moves to the next line whole, a long one runs on
        if (at && at + Math.min(d, 24) > columns) { at = 0; row++; }
        for (let i = 0; i < d; i++) {
          if (at >= columns) { at = 0; row++; }
          marks.push([box.x + (at + .5) * a, box.y + row * leading + k * gap]);
          at++;
        }
        at += 1;
      }
      heads.at(-1).end = [box.x + at * a, box.y + row * leading + k * gap];
      row++;
    });
    return { a, leading, marks, heads, h: (row - 1) * leading + (active.length - 1) * gap };
  };
  let lo = 1.5, hi = 14;
  for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (set(mid).h <= box.h) lo = mid; else hi = mid; }
  return set(lo);
}

const LEAD = 'I build web products and test what AI agents, search engines and programming languages can really do.';

/** days: [[date, contributions], ...], a year of them. */
export function portrait({ days: year, still = false, phone = false }) {
  const made = year.reduce((sum, d) => sum + d[1], 0);
  // one comma each, until there are too many to draw smoothly
  const per = [1, 2, 5, 10, 25, 50, 100].find((q) => made / q <= 3000) ?? Math.ceil(made / 3000);
  const days = year.map(([date, d]) => [date, d, d && Math.max(1, Math.round(d / per))]), total = days.reduce((sum, d) => sum + d[2], 0);
  const w = phone ? 390 : 846, h = phone ? 800 : 560;
  // where things are
  const photo = phone ? { x: 0, y: 0, w: 390 } : { x: 392, y: 14, w: 440 };
  const k = photo.w / W, bottom = photo.y + H * k;
  const size = phone ? 88 : 111;
  const name = phone ? [['Robert', 22, 446], ['Vind-', 22, 522], ['Gardoș', 22, 598]] : [['Robert', 24, 414], ['Vind-Gardoș', 24, 511]];
  const page = write(days, phone ? { x: 22, y: 172, w: 346, h: 604, head: 25 } : { x: 146, y: 124, w: 672, h: 408, gap: .62 });
  const marks = print(total).map(([x, y, s]) => [photo.x + x * k, photo.y + y * k, s * k]).sort((p, q) => p[1] - q[1] || p[0] - q[0]);
  const s = page.a * 1.24, rnd = random(2131);

  // seconds inside a loop: the page is written from `out`, the portrait returns from `back`
  const loop = 24, out = 8, back = 18.4, sweep = 2.4, fly = 1.7;

  // the flock leaves upwards, turns over the page and comes down on its line; then the reverse
  const ALONG = [.06, .24, .5, .76, .94], reach = phone ? 90 : 130;
  const flight = (p, q, leaving) => {
    const wide = reach * (.7 + rnd() * .6), high = reach * (.55 + rnd() * .8);
    const a = leaving ? [p[0] - wide * .55, p[1] - high] : [p[0] + wide * .5, p[1] - high * .9];
    const b = leaving ? [q[0] + wide * .9, q[1] - high * .45] : [q[0] - wide * .8, q[1] - high * .35];
    return even(fly, [p, ...ALONG.map((t) => { const u = 1 - t; return [0, 1].map((i) => Math.round(u * u * u * p[i] + 3 * u * u * t * a[i] + 3 * u * t * t * b[i] + t * t * t * q[i])); }), q]);
  };

  // the first print falls like rain, the lowest rows first; rows that have not started yet stay hidden
  const bands = phone ? 20 : 24;
  const rows = Array.from({ length: bands }, () => []);
  marks.forEach(([x, y, z], i) => {
    const d = sweep * i / total + rnd() * .4, end = page.marks[i], k0 = z / 156, k1 = s / 156, big = Math.max(z, s) * (1.05 + rnd() * .75) / 156;
    const band = Math.min(bands - 1, Math.floor((bottom - y) / (bottom - photo.y) * bands));
    const drop = .5 + rnd() * .2, late = rnd() * .35, up = (v) => -v / k0;
    const rain = move(.1 + band * 1.75 / bands, [[late, [(rnd() - .5) * 30 / k0, up(y + 20 + rnd() * 60)]], [late + drop, [0, 0], 'fall'], [late + drop + .09, [0, up(5 + rnd() * 6)], 'out'], [late + drop + .2, [0, 0], 'fall']], { sum: true, first: true, keep: false, digits: 0 });
    rows[band].push(comma(x, y, z, rain
      + move(out + d, flight([x, y], end, true)) + grow(out + d, even(fly, [k0, big, k1]), { sum: true })
      + move(back + d, flight(end, [x, y], false)) + grow(back + d, even(fly, [k1, big, k0]), { sum: true })
      + grow([4.6 + d, out + 5.4 + d], even(.34, [1, 1.6, 1]), { sum: true, keep: false }), '', GRAIN));
  });
  const body = rows.map((r, band) => `<g>${wait(.1 + band * 1.75 / bands)}${r.join('')}</g>`).join('');

  /* the white paper behind the photo */
  const plate = `<path fill="${PAPER}" transform="translate(${pair(photo.x, photo.y)})scale(${n(photo.w / 640, 4)})" d="${source.plate}">${fade(0, [[1.2, 0], [2.7, 1, 'soft']], { first: true, keep: false })}${fade(out + .2, [[0, 1], [2, 0, 'soft']])}${fade(back + .6, [[0, 0], [2.4, 1, 'soft']])}</path>`;

  /* the name: letters drop out of the frame before the page is written, and jump back */
  const cap = capHeight('name', size) / 2, all = name.reduce((q, [word]) => q + word.length, 0);
  let letters = '', order = 0, tail;
  for (const [word, x, y] of name) for (const g of layout(word, 'name', -36).glyphs) {
    const cx = x + (g.x + g.w / 2) * size / 1000, cy = y - cap, spin = (rnd() - .5) * 70, go = out + .1 + rnd() * .75, up = back + 1 + 1.15 * order++ / all;
    if (g.c === 'ș') tail = { x: x + g.x * size / 1000, y };
    const inner = move(go, [[0, [cx, cy]], [.16, [cx, cy - 9], 'out'], [.95, [cx + spin * .5, h + 120], 'fall']]) + turn(go, [[.1, 0], [.95, spin, 'in']], { sum: true })
      + move(up, [[0, [cx, h + 120]], [.42, [cx, cy - 16], 'out'], [.62, [cx, cy + 4], 'io'], [.76, [cx, cy], 'io']]) + turn(up, [[0, -spin * .3], [.76, 0, 'out']], { sum: true })
      + (g.c === 'ș' ? [[3.05, true], [back + 3.75, false]].map(([t, first]) => move(t, [[0, [cx, cy]], [.07, [cx, cy + 5], 'out'], [.25, [cx, cy], 'io']], { first })).join('') : '');
    letters += `<path transform="translate(${pair(cx, cy)})" d="${shape(g.d, g.w, size)}">${inner}</path>`;
  }

  /* the red comma of the ș: last to land */
  const rs = size * .312, rx = tail.x + size * .23, ry = tail.y + size * .174;
  const bounce = [[0, [rx, -60]], [.55, [rx, ry], 'fall'], [.72, [rx, ry - 26], 'out'], [.89, [rx, ry], 'fall'], [.99, [rx, ry - 9], 'out'], [1.09, [rx, ry], 'fall']];
  const red = `<g>${wait(2.5)}<g transform="translate(${pair(rx, ry)})" fill="${RED}">${move(2.5, bounce, { first: true })}${move(out + .95, [[0, [rx, ry]], [.13, [rx, ry - 14], 'out'], [.75, [rx + 10, h + 60], 'fall']])}${move(back + 3.2, bounce)}<path transform="scale(${n(rs / 156, 4)})" d="${COMMA}"/></g></g>`;

  /* words beside the portrait */
  const beside = fade(out, [[0, 1], [.45, 0, 'out']]) + fade(back + 1.6, [[0, 0], [.8, 1, 'soft']]);
  const words = phone
    ? text(LEAD, { x: 22, y: 640, size: 21, font: 'medium', width: 346, leading: 1.3, balance: true }) + text(`One comma for ${per > 1 ? `about ${per} contributions` : 'each contribution'} I made on GitHub in the last year.`, { x: 22, y: 750, size: 17, width: 346, leading: 1.35, balance: true })
    : text(LEAD, { x: 28, y: 48, size: 21, font: 'medium', width: 378, leading: 1.32, balance: true }) + text(`This portrait is made of ${count(total)} commas, one for ${per > 1 ? `about ${per} contributions` : 'each contribution'} I made on GitHub in the last year.`, { x: 28, y: 168, size: 17, width: 300, leading: 1.4 });

  /* words around the page */
  const shown = (t, body) => `<g opacity="0">${fade(out + t, [[0, 0], [.5, 1, 'out']])}${fade(back + .1, [[0, 1], [.35, 0, 'out']])}${body}</g>`;
  const span = [days[0][0], days.at(-1)[0]].map((d) => `${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`);
  const title = [`${count(made)} contributions,`, per > 1 ? `about ${per} to a comma` : 'one comma each'], fit = (words, size, track, width) => Math.min(size, size * width / measure(words, 'title', size, track));
  const head = shown(1.3, phone
    ? text(title, { x: 22, y: 50, size: Math.min(...title.map((t) => fit(t, 32, -12, 346))), font: 'title', leading: 1.14, track: -12 }) + text([`${span[0]} to ${span[1]}.`, 'Every word is a day.'], { x: 22, y: 116, size: 17, leading: 1.35 })
    : text(title.join(' '), { x: 28, y: 58, size: fit(title.join(' '), 36, -14, w - 56), font: 'title', track: -14 }) + text(`${span[0]} to ${span[1]}. Every word is a day.`, { x: 28, y: 86, size: 17 }));
  const labels = page.heads.map((m) => {
    const when = 1.1 + sweep * m.first / total, sum = count(m.total);
    return shown(when, text(MONTHS[+m.key.slice(5) - 1], { x: phone ? 22 : 28, y: phone ? m.y - 11 : m.y + s * .32, size: phone ? 16 : 17, font: 'bold' }))
      + shown(when + 1.2 + sweep * m.total / made, phone ? text(sum, { x: 368, y: m.y - 11, size: 16, anchor: 'end' }) : text(sum, { x: Math.min(m.end[0] + 2, w - 28 - measure(sum, 'bold', 15)), y: m.end[1] + s * .32, size: 15, font: 'bold' }));
  }).join('');

  return drawing({ w, h, field: LAKE, loop, still, title: `Portrait of Robert Vind-Gardoș made of ${count(total)} commas, for ${count(made)} GitHub contributions in the last year` },
    `${plate}<g fill="${INK}">${body}<g>${letters}</g><g>${beside}${words}</g>${head}${labels}</g>${red}`);
}

/** A letter drawn around its own middle, at its final size. */
function shape(d, w, size) {
  const k = size / 1000;
  return shift(d, -w / 2, 375).replace(/-?\d+/g, (v) => ' ' + n(v * k, 2)).replace(/([a-zA-Z]) /g, '$1').replace(/ -/g, '-');
}
