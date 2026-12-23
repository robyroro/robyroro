/**
 * Tamp: the same small program, token by token, in four languages. The block with the
 * name of the language packs it down until 37 of the 67 tokens are left.
 */
import { readFileSync } from 'node:fs';
import { INK, LAKE, PAPER, arc, drawing, even, fade, grow, lerp, measure, move, n, pair, random, roll, text, turn } from '../svg.mjs';

const { totals, gcd } = JSON.parse(readFileSync(new URL('../data/tokens.json', import.meta.url), 'utf8'));
const ORDER = [['c', 'C'], ['rust', 'Rust'], ['python', 'Python'], ['tamp', 'Tamp']];

/** Where each token sits, in characters. A token that is only a line break keeps one cell. */
function cells(tokens, columns) {
  let line = 0, col = 0;
  const out = [];
  for (const t of tokens) {
    const shown = t.replace(/\n/g, ''), wide = Math.max(1, shown.length);
    if (col + shown.length > columns) { line++; col = 0; }
    out.push({ t: shown, col, line, wide });
    col += shown.length || 1;
    if (t.includes('\n')) { line++; col = 0; }
  }
  return { tiles: out, lines: Math.max(...out.map((c) => c.line)) + 1 };
}
/** Longest common run of equal tokens: those are carried over from one language to the next. */
function same(a, b) {
  const L = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i].t.trim() === b[j].t.trim() && a[i].t.trim() ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const map = new Map();
  for (let i = 0, j = 0; i < a.length && j < b.length;) { if (a[i].t.trim() && a[i].t.trim() === b[j].t.trim()) map.set(i++, j++); else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  return map;
}

export function tamp({ still = false, phone = false } = {}) {
  const w = phone ? 390 : 846, h = phone ? 700 : 520;
  const size = phone ? 14 : 15.5, cw = measure('0', 'code', size), lh = phone ? 21.5 : 23, left = phone ? 22 : 40, floor = phone ? 560 : 470;
  const slab = phone ? { x: 12, w: 366, h: 110 } : { x: 28, w: 420, h: 132 };
  const columns = Math.floor((slab.w - 2 * (left - slab.x)) / cw + .01);
  const sets = ORDER.map(([key]) => cells(gcd[key], columns));
  const spot = (k, i) => { const c = sets[k].tiles[i]; return [left + c.col * cw, floor - (sets[k].lines - 1 - c.line) * lh]; };
  const roof = (k) => floor - sets[k].lines * lh + lh * .24;

  const loop = 17.5, hits = [2.4, 4.6, 6.8], back = 14.9, rnd = random(321);

  /* every token lives from one language to the last one that still has it */
  const links = [0, 1, 2].map((k) => same(sets[k].tiles, sets[k + 1].tiles)), taken = sets.map(() => new Set()), lives = [];
  sets.forEach((set, k) => set.tiles.forEach((_, i) => {
    if (taken[k].has(i)) return;
    const life = { from: k, at: [i] };
    for (let q = k, j = i; q < 3 && links[q].has(j); q++) { j = links[q].get(j); taken[q + 1].add(j); life.at.push(j); }
    lives.push(life);
  }));

  const tile = (life) => {
    const last = life.from + life.at.length - 1, c = sets[life.from].tiles[life.at[0]], end = last === 3;
    // a token may keep its word but lose the space in front of it: centre the word in every tile
    const place = life.at.map((i, q) => { const p = spot(life.from + q, i), e = sets[life.from + q].tiles[i], pad = e.t.length - e.t.trimStart().length; return [p[0] + (e.t.trim() ? pad : 0) * cw, p[1]]; });
    const word = c.t.trim(), wide = (word.length || c.wide) * cw - 1.6, hold = place[0];
    const centre = [wide / 2, -size * .34], base = end ? place.at(-1) : place.at(-1);
    let a = '';
    // before its language comes, a token waits at zero size
    const show = (t, on, seconds) => grow(t, even(seconds, on ? [0, 1.18, .95, 1] : [1, 0]), {});
    if (life.from) a += grow(0, even(.01, [0, 0])) + show(hits[life.from - 1] + .06 + rnd() * .22, true, .34);
    else if (!end || place.length > 1) a += '';
    let m = life.from || place.length > 1 || !end ? move(0, even(.01, [hold, hold])) : '';
    for (let q = 1; q < place.length; q++) {
      const t = hits[life.from + q - 1], p = place[q - 1], z = place[q];
      m += move(t, even(.5 + rnd() * .12, arc(p, z, Math.min(p[1], z[1]) - 12 - rnd() * 54, 5)));
    }
    let spin = '';
    if (!end) {
      // thrown out sideways by the blow
      const t = hits[last], p = place.at(-1), side = p[0] + wide / 2 < slab.x + slab.w / 2 ? -1 : 1, far = side < 0 ? -140 - rnd() * 90 : phone ? w + 60 + rnd() * 80 : slab.x + slab.w + 90 + rnd() * 330;
      m += move(t, even(.95 + rnd() * .3, arc(p, [far, h + 60], p[1] - 30 - rnd() * 120, 7)));
      spin = turn(t, even(1.2, [0, side * (120 + rnd() * 300)]), { sum: true, keep: false });
    }
    // the way back to C
    if (life.from === 0) m += end ? move(back + .25 + rnd() * .2, even(.55, arc(place.at(-1), place[0], place[0][1] - 24 - rnd() * 40, 5))) : move(back + .3, even(.01, [place[0], place[0]]));
    if (life.from === 0 && !end) a += grow(back - .4, even(.01, [0, 0])) + show(back + .35 + rnd() * .3, true, .34);
    if (life.from > 0 && end) a += show(back + .15 + rnd() * .15, false, .2);
    const dead = !end; // not part of the finished picture
    return `<g transform="translate(${pair(...base)})"${dead ? ' visibility="hidden"' : ''}>${dead ? `<set attributeName="visibility" to="visible" begin="0"/>` : ''}${m}<g${dead ? '' : ''}>${a}<g>${spin}<path fill="${LAKE}" d="M0-${n(lh * .72)}h${n(wide)}v${n(lh - 1.8)}H0z"/>${word ? text(word, { size, font: 'code' }) : ''}</g></g></g>`;
  };
  const tiles = lives.map(tile).join('');

  /* the block */
  const top = (k) => roof(k) - slab.h, high = phone ? 170 : 64, rest = top(3), shake = hits.map((t) => move(t, even(.3, [[0, 0], [0, 7], [0, -4], [0, 2], [0, 0]]), { keep: false })).join('');
  const drop = hits.map((t, k) => move(t - (k ? .34 : .42), [[0, [slab.x, high - 10]], [k ? .34 : .42, [slab.x, top(k + 1)], 'fall'], ...(k < 2 ? [[k ? .52 : .6, [slab.x, top(k + 1) - 5], 'out'], [k ? .62 : .7, [slab.x, top(k + 1)], 'fall'], [k ? 1.5 : 1.55, [slab.x, high - 10], 'io']] : [[.5, [slab.x, top(3) - 9], 'out'], [.64, [slab.x, top(3)], 'fall']])])).join('');
  const block = `<g transform="translate(${pair(slab.x, rest)})">${move(0, even(.01, [[slab.x, high], [slab.x, high]]))}${move(hits[0] - 1.1, [[0, [slab.x, high]], [.6, [slab.x, high - 10], 'io']])}${drop}${move(back, [[0, [slab.x, rest]], [.75, [slab.x, high], 'io']])}<path fill="${INK}" d="M0 0h${slab.w}v${slab.h}H0z"/>${text('Tamp', { x: phone ? 18 : 22, y: slab.h - (phone ? 32 : 38), size: phone ? 86 : 104, font: 'title', fill: PAPER, track: -16 })}</g>`;

  /* the count */
  const big = phone ? 118 : 184, nx = phone ? 22 : 494, ny = phone ? 122 : 236;
  const counts = ORDER.map(([key]) => gcd[key].length);
  const number = roll(counts[0], [...hits.map((t, k) => [t, .62, counts[k + 1]]), [back + .2, .8, counts[0]]], { x: nx, y: ny, size: big, shows: counts[3], turns: 0 });
  const named = ORDER.map(([, label], k) => {
    const on = k ? hits[k - 1] : back + .25, off = k < 3 ? hits[k] : back + .1, lx = phone ? 198 : nx + 4, ly = phone ? 82 : ny + 52;
    return `<g${k < 3 ? ' opacity="0"' : ''}>${fade(0, even(.01, k ? [0, 0] : [1, 1]))}${fade(on + .05, even(.2, [0, 1]))}${fade(off, even(.12, [1, 0]))}${text(['tokens for this', `function in *${label}*`], { x: lx, y: ly, size: phone ? 21 : 27, font: 'medium', leading: 1.24 })}</g>`;
  }).join('');
  const all = text([`The same ten small programs: ${totals.c} tokens in C, ${totals.rust} in Rust, ${totals.python} in Python, ${totals.tamp} in Tamp.`], { x: phone ? 22 : nx + 4, y: phone ? 612 : 386, size: phone ? 18 : 18, width: phone ? 346 : 310, leading: 1.4 });

  return drawing({ w, h, field: PAPER, loop, still, title: `Tamp: the same function takes ${counts[0]} tokens in C, ${counts[1]} in Rust, ${counts[2]} in Python and ${counts[3]} in Tamp` },
    `<g>${shake}<path d="M${slab.x} ${floor + lh * .4}h${slab.w}v3h-${slab.w}z"/>${number}${named}${all}${block}${tiles}</g>`);
}
