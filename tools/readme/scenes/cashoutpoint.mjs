/** CashoutPoint: the mark draws itself, and the public counter of the site rolls up. */
import { PAPER, count, drawing, even, fade, measure, n, pair, roll, rollWidth, text, vary } from '../svg.mjs';

// the public counter on cashoutpoint.com in December 2026
const ACCOUNTS = 12813, OFFERS = 98524;
const MARK = 'M128 128C102 96 88 85 68 85C15 85 15 171 68 171C88 171 102 160 128 128C154 96 168 85 188 85C241 85 241 171 188 171C168 171 154 160 128 128Z';
const LENGTH = 569; // of the mark, measured

/** 98,524 as rolling digits with a still comma between them. */
function counter(value, begin, { x, y, size }) {
  const high = Math.floor(value / 1000), low = value % 1000, gap = measure(',', 'title', size) * .92;
  const zero = (v, p) => roll(0, [[begin, 1.9 + p, v], [15.2, .7, 0]], { x: x + (p ? rollWidth(2, size) + gap : 0), y, size, shows: v, turns: 1 });
  return zero(high, 0) + text(',', { x: x + rollWidth(2, size), y, size, font: 'title' }) + zero(low, .35);
}

export function cashoutpoint({ still = false, phone = false } = {}) {
  const w = phone ? 390 : 846, h = phone ? 572 : 380, loop = 16.4;
  const k = phone ? 1.6 : 1.72, [mx, my] = phone ? [195 - 128 * 1.6, 238 - 128 * 1.6] : [624 - 128 * 1.72, 130 - 128 * 1.72];
  const size = phone ? 58 : 66, left = phone ? 22 : 28, row = phone ? 408 : 322;
  const stroke = (width, extra) => `<path fill="none" stroke="url(#g)" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" d="${MARK}" ${extra}`;
  const mark = `<g transform="translate(${pair(mx, my)})scale(${k})"><path fill="none" stroke="#1a2233" stroke-width="27" stroke-linejoin="round" d="${MARK}"/>`
    + `${stroke(27, `stroke-dasharray="${LENGTH} ${LENGTH}">`)}${vary('stroke-dashoffset', 0, [[0, LENGTH], [.25, LENGTH], [2.1, 0, 'io']], { digits: 0 })}${vary('stroke-dashoffset', 15, [[0, 0], [1.1, -LENGTH, 'io']], { digits: 0 })}</path>`
    // a light that keeps running along the mark
    + `<path fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" d="${MARK}" stroke-dasharray="34 ${LENGTH - 34}" opacity="0">${[2.6, 6.2, 9.8].map((t) => vary('stroke-dashoffset', t, [[0, 0], [3.2, -LENGTH, 'io']], { digits: 0 }) + fade(t, [[0, 0], [.3, .9], [2.8, .9], [3.2, 0]])).join('')}</path></g>`;
  const label = (words, x, y) => text(words, { x, y, size: phone ? 17 : 18 });
  const second = phone ? left : 446;
  return drawing({ w, h, field: '#0a0d13', loop, still, title: `CashoutPoint: ${count(ACCOUNTS)} accounts and ${count(OFFERS)} completed offers in December 2026` },
    `<linearGradient id="g"><stop stop-color="#2055ff"/><stop offset="1" stop-color="#00d2eb"/></linearGradient>${mark}<g fill="${PAPER}">`
    + text('CashoutPoint', { x: left, y: phone ? 60 : 74, size: phone ? 42 : 50, font: 'title', track: -16 })
    + text(['Co-founder and web developer', 'since December 2020.'], { x: left, y: phone ? 96 : 114, size: phone ? 18 : 20, font: 'medium', leading: 1.34 })
    + counter(OFFERS, .5, { x: left - 3, y: row, size }) + label('completed offers', left, row + 30)
    + counter(ACCOUNTS, .9, { x: second - 3, y: phone ? row + 112 : row, size }) + label('accounts, December 2026', second, (phone ? row + 112 : row) + 30)
    + '</g>');
}
