/** Shade: three links arrive full of trackers. The 67 names it removes from any link end up on the floor. */
import { readFileSync } from 'node:fs';
import { PAPER, arc, drawing, even, fade, grow, measure, move, n, pair, random, text, turn } from '../svg.mjs';

const names = JSON.parse(readFileSync(new URL('../data/trackers.json', import.meta.url), 'utf8'));
const FIELD = '#120f2d', PANEL = '#2a1f73', NAME = '#b3aaff', DIM = '#5d569c';

export function shade({ still = false, phone = false } = {}) {
  const w = phone ? 390 : 846, h = phone ? 720 : 540, rnd = random(67);
  const size = phone ? 15 : 20, cw = measure('0', 'code', size), wall = phone ? 264 : 352, lane = phone ? 36 : 42, top = phone ? 170 : 152;
  const links = ['https://example.com/news', 'https://example.org/shoes', 'https://example.net/recipe'];
  const row = (i) => top + lane * (i + .5) + size * .33;
  const loop = 17, go = 1.4, seconds = 8.6, clear = 14.4;

  // a fixed shuffle, so that the families of names (oft_, bsft_, …) do not arrive together
  const order = names.map((name) => [rnd(), name]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
  const lanes = links.map((_, l) => { let x = wall + 4; return order.filter((_, i) => i % 3 === l).map((name, i) => { const q = { name, l, x, first: !i }; x += (name.length + 3) * cw; return q; }).concat({ end: x }); });
  const longest = Math.max(...lanes.map((l) => l.at(-1).end)) - wall, speed = longest / seconds;
  const words = lanes.flatMap((l) => l.slice(0, -1)).map((q) => ({ ...q, t: go + (q.x - wall) / speed })).sort((a, b) => a.t - b.t);

  // the pile: rows from the floor up, each a little crooked
  const small = phone ? 12.8 : 16.4, cs = measure('0', 'code', small), floor = h - (phone ? 64 : 58), leading = small * 1.17, left = phone ? 20 : 28, right = w - left;
  let r = 0, x = left, wide = right - left;
  const slots = words.map((q) => {
    const need = q.name.length * cs;
    const inset = () => Math.max(0, r - 1) * (phone ? 2.4 : 15);
    if (x + need > right - inset()) { r++; x = left + inset() + rnd() * 14; }
    const s = [x + need / 2, floor - r * leading - small * .3];
    x += need + (phone ? 6 : 7) + rnd() * (phone ? 6 : 9);
    return s;
  });

  const falling = words.map((q, i) => {
    const y = row(q.l), word = q.name.length * cw, k = small / size, tilt = (rnd() - .5) * 13, [sx, sy] = slots[i];
    const from = [q.x + cw + word / 2, y - size * .33], cut = [wall + 4 + cw + word / 2, y - size * .33], seconds = .85 + rnd() * .3, spin = (rnd() < .5 ? -1 : 1) * (180 + rnd() * 200);
    const away = clear + rnd() * .35;
    return `<g transform="translate(${pair(sx, sy)})">${move(0, even(.01, [from, from]))}${move(go, [[0, from], [Math.max(.02, q.t - go), cut]])}${move(q.t, even(seconds, arc(cut, [sx, sy], cut[1] - 4 - rnd() * 16, 7)))}`
      + `${move(q.t + seconds, even(.2, [[sx, sy], [sx, sy - 3 - rnd() * 4], [sx, sy]]))}${move(away, [[0, [sx, sy]], [.7, [sx + (rnd() - .5) * 60, h + 90], 'fall']])}${move(15.4, [[0, [from[0] + 520, from[1]]], [1.1, from, 'out']])}`
      + `<g transform="rotate(${n(tilt)})scale(${n(k, 3)})">${turn(0, even(.01, [0, 0]))}${grow(0, even(.01, [1, 1]), { sum: true })}${turn(q.t, even(seconds, [0, spin * .6, tilt]))}${grow(q.t, even(seconds, [1, 1.15, k]), { sum: true })}${turn(15.38, even(.01, [0, 0]))}${grow(15.38, even(.01, [1, 1]), { sum: true })}`
      + `${text(q.name, { x: -word / 2, y: size * .33, size, font: 'code', fill: NAME })}</g></g>`
      // the punctuation around the name goes out when the name is cut
      + `<g opacity="0" fill="${DIM}" transform="translate(${pair(...from)})">${fade(0, even(.01, [1, 1]))}${move(0, even(.01, [from, from]))}${move(go, [[0, from], [Math.max(.02, q.t - go), cut]])}${fade(q.t, even(.12, [1, 0]))}${move(15.4, [[0, [from[0] + 520, from[1]]], [1.1, from, 'out']])}${fade(15.38, even(.01, [1, 1]))}${text(q.first ? '?' : '&', { x: -word / 2 - cw, y: size * .33, size, font: 'code' })}${text('=…', { x: word / 2, y: size * .33, size, font: 'code' })}</g>`;
  }).join('');

  const kept = links.map((l, i) => `<g>${move(words.filter((q) => q.l === i).map((q) => q.t), even(.14, [[0, 0], [-3, 0], [0, 0]]), { keep: false, digits: 0 })}${text(l, { x: phone ? 22 : 28, y: row(i), size, font: 'code', fill: PAPER })}</g>`).join('');
  return drawing({ w, h, field: FIELD, loop, still, title: `Shade removes ${names.length} known click identifiers from links before the browser connects` },
    `${text('Shade cuts the trackers off the links you open', { x: phone ? 22 : 28, y: phone ? 50 : 60, size: phone ? 31 : 38, font: 'title', width: phone ? 350 : 640, leading: 1.12, track: -12, fill: PAPER })}`
    + `<path fill="${PANEL}" d="M0 ${top}h${wall}v${lane * 3}H0z"/>${kept}${falling}`
    + text(`These ${names.length} names are gone before the browser connects.`, { x: phone ? 22 : 28, y: h - (phone ? 34 : 22), size: phone ? 17 : 17, width: phone ? 346 : 790, leading: 1.3, fill: PAPER }));
}
