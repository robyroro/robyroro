/** STRAT Agency: its mark, built layer by layer, the way its home page describes the work. */
import { PAPER, drawing, even, move, n, pair, text } from '../svg.mjs';

const FIELD = '#2346e5';
// top to bottom, as on stratagency.ro
const LAYERS = ['#ffffff', '#f87868', '#f8c060', '#f4f4fb', '#48f0c0', '#b8a8f8', '#202880'];
const MARK = [[0, -132], [105, -78], [105, -13], [-23, -77], [-23, -43], [105, 22], [105, 78], [0, 132], [-105, 78], [-105, 13], [23, 77], [23, 43], [-105, -22], [-105, -78]];

const tint = (hex, f) => '#' + [1, 3, 5].map((i) => Math.round(Math.min(255, parseInt(hex.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0')).join('');

/** One slab: the faces that look at us, then the top. */
function slab(colour, points, thick) {
  const area = points.reduce((s, p, i) => { const q = points[(i + 1) % points.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  const sides = points.map((p, i) => [p, points[(i + 1) % points.length]]).filter(([p, q]) => (q[0] - p[0]) * Math.sign(area) < -.5)
    .sort((a, b) => a[0][1] + a[1][1] - b[0][1] - b[1][1])
    .map(([p, q]) => { const slope = (q[1] - p[1]) / (q[0] - p[0]), light = .84 + .13 * Math.max(-1, Math.min(1, -slope)); return `<path fill="${tint(colour, light)}" d="M${pair(...p)}L${pair(...q)}v${n(thick)}L${pair(p[0], p[1] + thick)}Z"/>`; }).join('');
  return `${sides}<path fill="${colour}" d="M${points.map((p) => pair(...p)).join('L')}Z"/>`;
}

export function strat({ still = false, phone = false } = {}) {
  const w = phone ? 390 : 846, h = phone ? 604 : 440, k = phone ? .47 : .5;
  // the tilt of the mark, measured on the agency's own rendering
  const points = MARK.map(([x, y]) => [(2.281 * x + .917 * y) * k, (-.838 * x + 1.593 * y) * k]);
  const thick = phone ? 15 : 16, [cx, cy] = phone ? [195, 316] : [632, 178];
  const loop = 13, order = LAYERS.length;
  const body = LAYERS.map((colour, i) => ({ colour, i })).reverse().map(({ colour, i }) => {
    const y = cy + i * thick, land = .35 + (order - 1 - i) * .42, off = 11.3 + i * .12, lift = (order - 1 - i) * (phone ? 13 : 14);
    const at = (dy) => [cx, y + dy];
    return `<g transform="translate(${pair(cx, y)})">${move(0, even(.01, [at(-h - 80), at(-h - 80)]))}`
      + move(land, [[0, at(-h - 80)], [.5, at(0), 'fall'], [.6, at(-9), 'out'], [.71, at(0), 'fall']])
      // the finished mark opens like an accordion and closes again
      + move(5.6 + (order - 1 - i) * .03, [[0, at(0)], [.8, at(-lift + (order - 1) * (phone ? 4 : 5)), 'io'], [2.1, at(-lift + (order - 1) * (phone ? 4 : 5))], [2.65, at(0), 'in'], [2.74, at(-4), 'out'], [2.84, at(0), 'fall']])
      + move(off, [[0, at(0)], [.14, at(7), 'out'], [.75, at(-h - 80), 'in']])
      + `${slab(colour, points, thick + .5)}</g>`;
  }).join('');
  return drawing({ w, h, field: FIELD, loop, still, title: 'STRAT Agency: the mark of the agency, seven coloured layers that stack up' },
    body + `<g fill="${PAPER}">${text('STRAT Agency', { x: phone ? 22 : 28, y: phone ? 60 : 74, size: phone ? 40 : 50, font: 'title', track: -16 })}`
    + `${text('Brands, websites and digital products, built layer by layer.', { x: phone ? 22 : 28, y: phone ? 100 : 116, size: phone ? 21 : 23, font: 'medium', width: phone ? 340 : 330, leading: 1.32 })}`
    + `${text(['Co-founder since August 2026.'], { x: phone ? 22 : 28, y: h - 30, size: 18 })}</g>`);
}
