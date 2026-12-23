/** Recompensated: a walk through the real pages. The pointer is a comma, and so is every page change. */
import { readFileSync } from 'node:fs';
import { COMMA, INK, PAPER, drawing, even, grow, move, n, pair } from '../svg.mjs';

const image = (name) => `data:image/webp;base64,${readFileSync(new URL(`../data/recompensated-${name}.webp`, import.meta.url)).toString('base64')}`;

export function recompensated({ still = false, phone = false } = {}) {
  const w = phone ? 390 : 846, h = phone ? 665 : 529;
  const f = phone ? 390 / 780 : 846 / 2160, at = (x, y) => [x * f, y * f];
  // [page, where the click that opens the next page happens, seconds on the page]
  const pages = phone
    ? [['phone-home', at(389, 629), 3.4], ['phone-account', at(68, 55), 4.6]]
    : [['home', at(1254, 59), 3.2], ['home-dark', at(226, 896), 3.4], ['account', at(283, 545), 3.8], ['cashout', at(590, 59), 3.6]];
  const loop = pages.reduce((t, p) => t + p[2], 0), grown = 1.05, far = ([x, y]) => Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) / 33;
  const picture = (name, id = '') => `<image${id} width="${w}" height="${h}" preserveAspectRatio="xMidYMin slice" href="${image(name)}"/>`;

  let t = 0, clips = '', layers = '', walk = [], press = [];
  pages.forEach(([name, spot, seconds], i) => {
    t += seconds;
    const next = pages[(i + 1) % pages.length][0], last = i === pages.length - 1, open = t - grown;
    walk.push([Math.max(0, open - 1.15), open - .32, spot]);
    press.push(open - .22);
    clips += `<clipPath id="c${i}"><path transform="translate(${pair(...spot)})scale(0)" d="${COMMA}">${move(open, even(.01, [spot, spot]))}${grow(open, [[0, 0], [grown, far(spot), 'in']], { sum: true })}${move(0, even(.01, [spot, spot]))}${grow(0, even(.01, [0, 0]), { sum: true })}</path></clipPath>`;
    layers += `<g clip-path="url(#c${i})">${last ? '<use href="#home"/>' : picture(next)}</g>`;
  });

  // the pointer rests where the last click happened and leaves for the next one
  const s = phone ? 40 : 34, rest = pages.at(-1)[1], stops = walk.map(([a, b, spot], i) => ({ a, b, from: i ? walk[i - 1][2] : rest, to: spot }));
  const pointer = `<g transform="translate(${pair(...(phone ? at(560, 760) : at(1000, 760)))})">${stops.map(({ a, b, from, to }) => move(a, [[0, from], [b - a, to, 'io']])).join('')}${move(0, even(.01, [rest, rest]))}`
    + `<g>${grow(press, even(.3, [1, .72, 1.08, 1]), { alone: true, keep: false })}<path transform="rotate(-24)scale(${n(s / 156, 3)})" fill="${PAPER}" stroke="${INK}" stroke-width="16" stroke-linejoin="round" d="${COMMA}"/></g></g>`;

  return drawing({ w, h, loop, still, title: 'Recompensated: the home page in light and dark, the member account and the cash-out page' },
    `<defs>${clips}</defs>${picture(pages[0][0], ' id="home"')}${layers}${pointer}`);
}
