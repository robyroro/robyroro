/** Lost in Locale: a point read as a decimal point, and 862 runs that show how often a value came out wrong. */
import { readFileSync } from 'node:fs';
import { COMMA, INK, PAPER, PINK, RED, arc, commas, drawing, even, fade, grow, layout, measure, move, n, pair, random, shift, text, turn, vary } from '../svg.mjs';

const { regional, plain } = JSON.parse(readFileSync(new URL('../data/runs.json', import.meta.url), 'utf8'));

export function lostInLocale({ still = false, phone = false } = {}) {
  const w = phone ? 390 : 846, h = phone ? 676 : 542, left = phone ? 22 : 28, rnd = random(862);
  const loop = 16, slip = 3.2, back = 13.2;

  /* two blocks of runs: wrong first, then nothing saved, then correct */
  const wide = phone ? 346 : 380, columns = phone ? 41 : 44, pitch = wide / columns, s = pitch * 1.02;
  const blocks = [[regional, left, phone ? 268 : 330], [plain, phone ? left : w - 28 - wide, phone ? 482 : 330]].map(([runs, x, y], b) => {
    const [good, wrong, none] = runs, spot = (i) => [x + (i % columns + .5) * pitch, y + (Math.floor(i / columns) + .5) * pitch];
    const spots = Array.from({ length: good + wrong + none }, (_, i) => spot(i));
    const jump = b ? 7.4 : slip + 1.42;
    const reds = spots.slice(0, wrong).map(([p, q], i) => {
      const far = b ? rnd() * .4 : Math.hypot(p - spots[0][0], q - spots[0][1]) / 900 + rnd() * .1, up = 26 + rnd() * (b ? 34 : 62), side = (rnd() - .5) * 26;
      return `<g transform="translate(${pair(p, q)})">${move(jump + far, even(.72, arc([p, q], [p, q], q - up, 6).map(([, v], j) => [p + side * Math.sin(j / 6 * Math.PI), v])), { keep: false })}<path transform="scale(${n(s * 1.12 / 156, 4)})" d="${COMMA}">${grow(jump + far, even(.72, [1, 1.9, 1]), { sum: true, keep: false })}</path></g>`;
    }).join('');
    const total = good + wrong + none, big = phone ? 46 : 56, ty = y + Math.ceil(total / columns) * pitch + (phone ? 48 : 60), num = measure(String(wrong), 'title', big) + 12;
    const words = b ? `of ${total} runs went wrong with the same values written plainly, like 1570.04` : `of ${total} runs went wrong with regional formats, like 1.570,04`;
    return `<path d="${commas(spots.slice(wrong + none), s * .74)}"/><path fill="${PAPER}" d="${commas(spots.slice(wrong, wrong + none), s * .74)}"/><g fill="${RED}">${reds}</g>`
      + text(String(wrong), { x: x - 2, y: ty, size: big, font: 'title', track: -10 }) + text(words, { x: x + num, y: ty - (phone ? 20 : 24), size: phone ? 16 : 17, width: wide - num, leading: 1.36 });
  });

  /* the amount on the page, letter by letter */
  const size = phone ? 71 : 163, base = phone ? 206 : 262, glyphs = layout('1.570,04?', 'title', -22).glyphs, k = size / 1000;
  const target = [left + 20.5 * pitch, blocks && (phone ? 268 : 330) + .5 * pitch];
  const amount = glyphs.map((g, i) => {
    const x = left - (phone ? 2 : 6) + g.x * k, cx = x + g.w * k / 2, up = i === 1 ? .088 : .36, cy = base - size * up, d = shift(g.d, -g.w / 2, up * 1000), lost = i >= 4 && i <= 7, asked = i === 8;
    let a = '';
    if (i === 1) a = grow(slip - 1, [[0, 1], [.22, 1.7, 'out'], [.6, 1.7], [.9, 1, 'io']], { keep: false, sum: true });
    if (lost || asked) {
      const t = slip + .1 * (i - 4) + (asked ? .1 : 0), comma = i === 5, end = comma ? target : [cx + (rnd() - .3) * 160, h + 160];
      const way = arc([cx, cy], end, cy - 20 - rnd() * 50, 7), rise = back + .12 * (i - 4);
      return `<g transform="translate(${pair(cx, cy)})">${move(t, even(comma ? 1.02 : 1.15, way))}${move(rise, [[0, [cx, h + 160]], [.5, [cx, cy - 14], 'out'], [.72, [cx, cy], 'io']])}<g>${turn(t, even(comma ? 1.02 : 1.15, [0, comma ? 360 : (rnd() - .5) * 200]), { keep: !comma })}${turn(rise, even(.01, [0, 0]))}`
        + `<path transform="scale(${n(k, 4)})" d="${d}">${comma ? grow(t, [[0, k], [1.02, .034, 'in'], [1.04, 0]], { digits: 4 }) + grow(rise, even(.01, [k, k]), { digits: 4 }) : ''}${asked ? '' : vary('fill', slip - .35, [[0, INK], [.25, RED]]) + vary('fill', rise, even(.5, [RED, INK]))}</path></g></g>`;
    }
    return `<path transform="translate(${pair(cx, cy)})scale(${n(k, 4)})" d="${d}">${a}</path>`;
  }).join('');

  /* the sentence that runs into the amount */
  const say = (words, on) => `<g${on ? '' : ' opacity="0"'}>${on ? fade(slip + .5, even(.25, [1, 0])) + fade(back + .4, even(.35, [0, 1])) : fade(slip + .8, even(.3, [0, 1])) + fade(back, even(.25, [1, 0]))}${text(words, { x: left, y: phone ? 48 : 58, size: phone ? 29 : 36, font: 'title', width: phone ? 350 : 720, leading: 1.13, track: -12 })}</g>`;
  return drawing({ w, h, field: PINK, loop, still, title: `Lost in Locale: with regional formats ${regional[1]} of ${regional.reduce((a, b) => a + b)} agent runs saved a wrong value, with plain ones ${plain[1]} of ${plain.reduce((a, b) => a + b)}` },
    `<g fill="${INK}">${say('What does an AI agent save when the page says', true)}${say('One run took the point for a decimal point and saved', false)}${blocks.join('')}${amount}</g>`);
}
