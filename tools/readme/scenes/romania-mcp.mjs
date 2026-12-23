/** romania-mcp: every company in the country, a thousand to a comma. One of them opens and answers. */
import { readFileSync } from 'node:fs';
import { COMMA, INK, LAKE, PAPER, RED, commas, count, drawing, even, fade, grow, measure, move, n, pair, text, vary } from '../svg.mjs';

const map = JSON.parse(readFileSync(new URL('../data/map.json', import.meta.url), 'utf8'));

export function romaniaMcp({ still = false, phone = false } = {}) {
  const w = phone ? 390 : 846, h = phone ? 780 : 584;
  const set = phone ? map.phone : map.wide, k = phone ? .366 : .7, at = ([x, y]) => (phone ? [12 + x * k, 176 + y * k] : [134 + x * k, 62 + y * k]);
  const s = set.pitch * k * (phone ? 1.2 : 1.16), dip = (y) => y + s * .03;
  const loop = 20, land = `<path fill="#c6e2e9" d="M${map.border.map((p) => pair(...at(p))).join('L')}Z"/>`;

  /* a wave crosses the country from west to east */
  const counties = map.counties.map((c, i) => {
    const seat = at(c.seat), marks = set.marks[i].map((m) => { const q = at(m); return [q[0] - seat[0], dip(q[1] - seat[1])]; }), when = .3 + (seat[0] - at([0, 0])[0]) / (1000 * k) * 1.5;
    return `<g transform="translate(${pair(...seat)})"><path d="${commas(marks, s)}">${grow([when, 17.9 + when * .4], even(.62, [1, 1.32, .93, 1]), { keep: false })}</path></g>`;
  }).join('');

  /* the comma that opens: the one of its county closest to Mediaș, where the company is registered */
  const sibiu = map.counties.findIndex((c) => c.id === 'sibiu'), near = [...set.marks[sibiu]].sort((a, b) => Math.hypot(a[0] - map.medias[0], a[1] - map.medias[1]) - Math.hypot(b[0] - map.medias[0], b[1] - map.medias[1]))[0];
  const [ox, oy] = at(near), size = phone ? 2.86 : 3.62, [cx, cy] = phone ? [226, 424] : [640, 218], open = 2.3, shut = 17;
  const bubble = `<g transform="translate(${pair(cx, cy)})">${move(0, even(.01, [[ox, oy], [ox, oy]]))}${move(open, [[0, [ox, oy]], [.5, [ox, oy - 26], 'out'], [1.25, [cx, cy], 'io']])}${move(shut, [[0, [cx, cy]], [.8, [ox, oy], 'io']])}`
    + `<path d="${COMMA}" fill="${PAPER}" transform="scale(${size})">${vary('fill', 0, even(.01, [INK, INK]))}${vary('fill', open, [[.35, INK], [.7, PAPER]])}${vary('fill', shut, [[.3, PAPER], [.75, INK]])}`
    + `${grow(0, even(.01, [s / 156, s / 156]), { digits: 4 })}${grow(open, [[0, s / 156], [.5, s / 156 * 6, 'out'], [1.25, size * 1.05, 'io'], [1.5, size, 'io']], { digits: 4 })}`
    + `${[7.75, 11.75].map((t) => grow(t, even(.42, [size, size * .955, size * 1.02, size]), { keep: false })).join('')}${grow(shut, [[0, size], [.8, s / 156, 'io']], { digits: 4 })}</path></g>`;

  /* what the tools really answered on 23 December 2026 */
  const u = phone ? .83 : 1, lx = phone ? 128 : 513, ly = phone ? 326 : 92;
  const line = (t, i, off, body) => `<g>${fade(0, even(.01, [0, 0]))}${fade(t + i * .13, even(.25, [0, 1]))}${move(t + i * .13, [[0, [-14, 0]], [.32, [0, 0], 'out']])}${fade(off, even(.15, [1, 0]))}${body}</g>`;
  const call = (t, off, words) => { const wide = measure(words, 'code', 15 * u) + 6, id = `t${Math.round(t * 10)}`; return `<clipPath id="${id}"><path d="M${lx - 3} ${ly - 22}h${n(wide)}v34h-${n(wide)}z">${move(0, even(.01, [[-wide, 0], [-wide, 0]]))}${move(t - .1, [[0, [-wide, 0]], [.75, [0, 0]]])}</path></clipPath><g clip-path="url(#${id})">${fade(off, even(.15, [1, 0]))}${fade(t - .15, even(.01, [1, 1]))}${text(words, { x: lx, y: ly, size: 15 * u, font: 'code' })}</g>`; };
  const facts = [['registered_on', '2001-07-20'], ['vat_registered', 'true'], ['fiscally_inactive', 'false'], ['e_factura_registry', 'true'], ['deregistered', 'false']];
  const first = open + 1.35, second = 8, third = 12;
  const one = call(first, second - .25, 'company_lookup("14056826")')
    + line(first + .8, 0, second - .25, text('ROMGAZ', { x: lx - 3, y: ly + 60 * u, size: 50 * u, font: 'title', track: -10 }))
    + facts.map(([key, value], i) => line(first + 1, i + 1, second - .25, text(key, { x: lx, y: ly + (92 + i * 25) * u, size: 18 * u }) + text(value, { x: lx + 170 * u, y: ly + (92 + i * 25) * u, size: 18 * u, font: 'bold' }))).join('');
  const later = (body) => `<g opacity="0"><set attributeName="opacity" to="1" begin="0" fill="freeze"/>${body}</g>`;
  const digits = '"RO49AAAA1B31007593840001")', cell = measure('0', 'code', 15 * u);
  const two = later(call(second, third - .25, 'iban_check(')
    + line(second + .5, 0, third - .25, text(digits, { x: lx, y: ly + 23 * u, size: 15 * u, font: 'code' }) + `<path fill="${RED}" d="M${n(lx + 24 * cell)} ${n(ly + 28 * u)}h${n(cell)}v3.6h-${n(cell)}z"/>`)
    + line(second + .9, 2, third - .25, text('valid: false', { x: lx - 2, y: ly + 98 * u, size: 41 * u, font: 'title', track: -10 }))
    + line(second + 1, 4, third - .25, text('check digits don’t match, there’s a typo somewhere', { x: lx, y: ly + 134 * u, size: 19 * u, width: 262 * u, leading: 1.35 })));
  const three = later(call(third, shut - .1, 'exchange_rate("EUR")')
    + line(third + .7, 0, shut - .1, text('5.3492', { x: lx - 4, y: ly + 106 * u, size: (phone ? 78 : 82) * u, font: 'title', track: -18 }))
    + line(third + .9, 2, shut - .1, text('RON, 2026-12-22', { x: lx, y: ly + 148 * u, size: 21 * u, font: 'bold' })));

  const title = phone
    ? text('Check a Romanian company by asking an AI assistant', { x: 22, y: 48, size: 30, font: 'title', width: 350, leading: 1.12, track: -12 })
    : text(['Check a', 'Romanian', 'company by', 'asking an AI', 'assistant'], { x: 28, y: 56, size: 31, font: 'title', leading: 1.1, track: -12 });
  const legend = text([`One comma is ${count(set.per)} companies.`, 'ONRC data, 3 December 2026.'], { x: phone ? 22 : 28, y: h - (phone ? 46 : 48), size: phone ? 17 : 16, leading: 1.4 });

  return drawing({ w, h, field: LAKE, loop, still, title: 'romania-mcp: a map of Romania made of commas, a thousand companies to each. One comma opens and shows what the tool answered about ROMGAZ' },
    `${land}<g fill="${INK}">${title}${counties}${legend}</g>${bubble}<g fill="${INK}">${one}${two}${three}</g>`);
}
