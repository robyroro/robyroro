/** glassrag: 1,000 questions in two glasses. Following names moves 126 of them, and loses 5. */
import { readFileSync } from 'node:fs';
import { COMMA, DEEP, FAINT, GRAIN, LAKE, LOST, PAPER, arc, commas, count, drawing, even, fade, grow, lerp, move, n, pair, random, roll, rollWidth, text, turn, vary } from '../svg.mjs';

const data = JSON.parse(readFileSync(new URL('../data/questions.json', import.meta.url), 'utf8'));

export function glassrag({ still = false, phone = false } = {}) {
  const { total, search, links, gained, lost } = data, both = search - lost, neither = total - search - gained;
  const w = phone ? 390 : 846, h = phone ? 712 : 548;
  const glass = phone ? { w: 160, top: 284, h: 262, x: [22, 208], pad: 7 } : { w: 372, top: 234, h: 226, x: [28, 446], pad: 9 };
  const pitch = phone ? 6.95 : 10.1, step = pitch * .925, s = pitch * 1.18, floor = glass.top + glass.h - s * .72, columns = Math.floor((glass.w - 2 * glass.pad) / pitch);
  const inset = (glass.w - columns * pitch) / 2;
  const slot = (side, i) => {
    let row = 0, left = i;
    while (left >= columns - (row & 1)) left -= columns - (row++ & 1);
    return [glass.x[side] + inset + pitch * (left + .5 + (row & 1) * .5), floor - row * step, row];
  };
  const loop = 17, go = 1.7, spread = 4.3, fly = .95, back = 14.6, rnd = random(748);
  // up along the wall, over both rims, and down again
  const walls = [glass.x[0] + glass.w - 8, glass.x[1] + 8], ease = (t) => t * t * (3 - 2 * t);
  const throwing = (p, q) => arc(p, q, glass.top - 26 - rnd() * (phone ? 40 : 58), 9).map(([, y], i) => {
    const t = i / 9, x = lerp(p[0], q[0], lerp(t, ease(t), .75));
    if (y < glass.top - 6) return [x, y];
    const side = (t < .5 ? p : q)[0] > walls[0] + 10 ? 1 : 0;
    return [side ? Math.max(x, walls[1]) : Math.min(x, walls[0]), y];
  });

  /* the ones that stay, one shape per row */
  const rows = (side, amount, fill) => {
    const list = [];
    for (let i = 0; i < amount; i++) { const [x, y, r] = slot(side, i); (list[r] ??= []).push([x, y]); }
    return list.map((r, i) => `<path fill="${fill}" d="${commas(r, s)}">${move(8.2 + i * .035, even(.36, [[0, 0], [0, -4], [0, 1], [0, 0]]), { keep: false })}</path>`).join('');
  };

  /* the ones that move */
  const mover = (from, to, leaves, colours, extra = '') => {
    const out = throwing(from, to), spin = (to[0] < from[0] ? -1 : 1) * 360, again = back + rnd() * .7;
    return `<g transform="translate(${pair(...to)})">${move(0, even(.01, [from, from]))}${move(leaves, even(fly, out))}${turn(leaves, even(fly, [0, spin]), { sum: true, keep: false })}${extra}${move(again, even(.8, [...out].reverse()))}${turn(again, even(.8, [spin, 0]), { sum: true, keep: false })}`
      + `<path fill="${colours[1]}" transform="scale(${n(s / 156, 4)})" d="${phone ? GRAIN : COMMA}">${vary('fill', 0, even(.01, [colours[0], colours[0]]))}${vary('fill', leaves, even(.4, [colours[0], colours[1]]))}${vary('fill', again, even(.5, [colours[1], colours[0]]))}${grow(leaves, even(fly, [1, 1.7, 2.1, 1.7, 1]), { sum: true, keep: false })}${grow(8.2 + 1.3 * rnd(), even(.4, [1, 1.45, 1]), { sum: true, keep: false })}${grow(again, even(.8, [1, 1.5, 1]), { sum: true, keep: false })}</path></g>`;
  };
  // the top of the right pile leaves first, and fills the left pile in order
  const leaves = (i) => go + .5 + spread * (i / gained) ** .9;
  const won = Array.from({ length: gained }, (_, i) => mover(slot(1, neither + gained - 1 - i), slot(0, both + i), leaves(i) + rnd() * .05, [FAINT, LAKE])).join('');
  // the five that get lost land beside the pile and sink with it
  const gone = Array.from({ length: lost }, (_, j) => {
    const to = slot(1, neither + j), top = slot(1, neither + gained - 1), sink = [];
    // on top of the pile if that column is still full, otherwise in the gap at the end of its last row
    let row = top[2] + (top[0] > to[0] - pitch * .75 ? 1 : 0);
    const land = [to[0], floor - row * step];
    for (let i = 0; i < gained; i++) { const p = slot(1, neither + gained - 1 - i); if (p[2] < row && Math.abs(p[0] - to[0]) < pitch) { row = p[2]; sink.push([leaves(i) + .12, floor - row * step]); } }
    let y = land[1];
    const steps = sink.map(([t, next]) => { const m = move(t, even(.16, [[to[0], y], [to[0], next]])); y = next; return m; }).join('');
    const from = slot(0, both + j), out = throwing(from, land), t = go + j * .16, again = back + .1 + j * .08;
    return `<g transform="translate(${pair(...to)})">${move(0, even(.01, [from, from]))}${move(t, even(fly, out))}${turn(t, even(fly, [0, 360]), { sum: true, keep: false })}${steps}${move(again, even(.8, throwing(to, from)))}`
      + `<path fill="${LOST}" transform="scale(${n(s / 156, 4)})" d="${COMMA}">${vary('fill', 0, even(.01, [PAPER, PAPER]))}${vary('fill', t, even(.4, [PAPER, LOST]))}${vary('fill', again, even(.5, [LOST, PAPER]))}${grow(t, even(fly, [1, 1.7, 2.1, 1.7, 1]), { sum: true, keep: false })}${grow(9.6 + j * .12, even(.6, [1, 2.1, 1]), { sum: true, keep: false })}</path></g>`;
  }).join('');

  const jar = (x) => `<path fill="none" stroke="${PAPER}" stroke-width="${phone ? 2.5 : 3}" d="M${x} ${glass.top}v${glass.h + 2}h${glass.w}v-${glass.h + 2}"/>`;
  const size = phone ? 46 : 58, line = glass.top + glass.h + (phone ? 52 : 60), beside = rollWidth(3, size) + 12;
  const label = (side, words) => (phone ? text(words, { x: glass.x[side], y: line + 26, size: 16, width: glass.w, leading: 1.3 }) : text(words, { x: glass.x[side] + beside, y: line - 23, size: 17, width: glass.w - beside, leading: 1.36 }));
  const numbers = roll(search, [[go + 1.1, spread + .5, links], [back + .1, 1.3, search]], { x: glass.x[0], y: line, size, shows: links })
    + roll(total - search, [[go + .4, spread + .5, total - links], [back + .1, 1.3, total - search]], { x: glass.x[1], y: line, size, shows: total - links });
  const state = (words, on) => `<g${on ? '' : ' opacity="0"'}>${fade(0, even(.01, on ? [0, 0] : [1, 1]))}${fade(go, [[0, on ? 0 : 1], [on ? .5 : .25, on ? 1 : 0]])}${fade(back, [[0, on ? 1 : 0], [on ? .25 : .5, on ? 0 : 1]])}${text(words, { x: phone ? 22 : 28, y: phone ? 196 : 142, size: phone ? 18 : 19, font: 'medium', width: phone ? 346 : 790, leading: 1.3 })}</g>`;

  return drawing({ w, h, field: DEEP, loop, still, title: `glassrag: following names in the pages already found raises the questions with both pages found from ${search} to ${links} of ${count(total)}` },
    `<g fill="${PAPER}">${text('Search finds the first page. How do you reach the second?', { x: phone ? 22 : 28, y: phone ? 48 : 58, size: phone ? 30 : 37, font: 'title', width: phone ? 350 : 700, leading: 1.12, track: -12 })}`
    + state('Ordinary hybrid search', false) + state(`*glassrag* follows the names in the pages it found: ${gained} gained, ${lost} lost`, true)
    + `${jar(glass.x[0])}${jar(glass.x[1])}${rows(0, both, PAPER)}${rows(1, neither, FAINT)}${gone}${won}${numbers}${label(0, 'questions with both pages in the first five results')}${label(1, 'with at least one page missing')}</g>`);
}
