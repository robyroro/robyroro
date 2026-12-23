/**
 * Copies the data behind the scenes into data/, so that they can be rebuilt without the
 * other repositories. Run it only when a study or a tool changes:
 *
 *     node tools/readme/collect.mjs <website repo> <project-ghost parameters.txt> <counties.json>
 *
 * counties.json holds [[id, name, companies], ...], counted in the ONRC index that
 * romania-mcp publishes (snapshot of 3 December 2026, CC BY 4.0).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { random } from './svg.mjs';

const [site, parameters, counties] = process.argv.slice(2);
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const save = (name, value) => { writeFileSync(new URL(`./data/${name}.json`, import.meta.url), JSON.stringify(value) + '\n'); console.log(name, JSON.stringify(value).length, 'bytes'); };

/* Tamp: the tokens of one program in four languages, and the totals for ten */
const tokens = json(`${site}/src/data/tokens.json`);
save('tokens', { totals: tokens.totals, gcd: tokens.programs.gcd });

/* glassrag: bit 1 = both pages found with links, bit 2 = found by search alone */
const code = [...json(`${site}/src/data/questions.json`).code].map(Number);
const many = (f) => code.filter(f).length;
save('questions', { total: code.length, search: many((q) => q & 2), links: many((q) => q & 1), gained: many((q) => q & 1 && !(q & 2)), lost: many((q) => q & 2 && !(q & 1)) });

/* Lost in Locale: finished runs by format and outcome */
const { runs } = json(`${site}/src/data/runs.json`);
const outcome = (format) => [0, 1, 2].map((o) => runs.filter((r) => r[1] === format && r[5] === o).length);
save('runs', { regional: outcome(0), plain: outcome(1) });

/* Shade: identifiers cut from every link, whatever the site */
const list = readFileSync(parameters, 'utf8').split(/^\[click\]$/m)[1].split(/^\[campaign\]$/m)[0].split('\n').map((l) => l.replace(/#.*/, '').trim().split(/\s+/)).filter((l) => l[0]);
save('trackers', list.filter((l) => l.length === 1).map((l) => l[0]));

/* romania-mcp: one comma for a thousand companies, crowded around the county seat */
const SEATS = { bucuresti: [26.1025, 44.4268], cluj: [23.5914, 46.7712], timis: [21.2272, 45.7489], constanta: [28.6348, 44.1598], ilfov: [26.02, 44.58], iasi: [27.5879, 47.1585], brasov: [25.6012, 45.6427], bihor: [21.9189, 47.0465], prahova: [26.0163, 44.9367], dolj: [23.7949, 44.3302], arges: [24.8692, 44.8565], galati: [28.008, 45.4353], bacau: [26.9146, 46.567], mures: [24.5575, 46.5455], arad: [21.3123, 46.1866], sibiu: [24.1256, 45.7983], maramures: [23.5681, 47.6567], suceava: [26.2535, 47.6635], hunedoara: [22.9009, 45.8833], buzau: [26.8236, 45.15], neamt: [26.3806, 46.9275], dambovita: [25.4567, 44.9254], alba: [23.5805, 46.0733], 'satu mare': [22.8575, 47.7926], valcea: [24.3753, 45.1047], 'bistrita-nasaud': [24.5, 47.1333], gorj: [23.2747, 45.0378], braila: [27.9574, 45.2692], olt: [24.3647, 44.4304], vrancea: [27.1832, 45.6967], harghita: [25.8014, 46.3592], giurgiu: [25.9699, 43.9037], 'caras-severin': [21.8893, 45.3008], teleorman: [25.3333, 43.9686], vaslui: [27.7276, 46.6407], calarasi: [27.3333, 44.2], mehedinti: [22.6567, 44.6369], botosani: [26.6663, 47.7486], salaj: [23.0572, 47.1911], tulcea: [28.7914, 45.1716], ialomita: [27.3667, 44.5647], covasna: [25.7874, 45.8636] };
const rows = json(counties);
const named = (Array.isArray(rows) ? rows : rows.counties).filter((r) => r[0]);
const missing = named.filter((r) => !SEATS[r[0]]).map((r) => r[0]);
if (missing.length || named.length !== 42) throw new Error(`County seats: ${named.length} counties, unknown: ${missing}`);
const outline = json(`${site}/src/data/lakes.json`).outline;
const west = 20.24, north = 48.27, KX = Math.cos(45.96 * Math.PI / 180), unit = 1000 / ((29.7 - west) * KX);
const at = ([lon, lat]) => [(lon - west) * KX * unit, (north - lat) * unit];
const border = outline.map(at);
const inside = ([x, y]) => { let c = false; for (let i = 0, j = border.length - 1; i < border.length; j = i++) { const [a, b] = border[i], [p, q] = border[j]; if (b > y !== q > y && x < (p - a) * (y - b) / (q - b) + a) c = !c; } return c; };
// a mask of the country, so that testing a point costs nothing; `safe` keeps a margin for the comma itself
const MW = 1040, MH = 760, mask = new Uint8Array(MW * MH);
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) mask[y * MW + x] = inside([x + .5, y + .5]);
const land = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && mask[Math.floor(y) * MW + Math.floor(x)];
const safe = (x, y) => land(x + 5, y) && land(x - 5, y) && land(x, y + 5) && land(x, y - 5);
const companies = named.reduce((s, r) => s + r[2], 0), close = (a) => Math.round(a * 10) / 10;

/** Commas for `per` companies each: they start at the county seat and push each other apart. */
function crowd(per, pitch) {
  // whole commas per county that add up to the whole country (largest remainders)
  const share = named.map((r) => Math.floor(r[2] / per)), want = Math.round(companies / per);
  named.map((r, k) => [r[2] / per % 1, k]).sort((a, b) => b[0] - a[0]).slice(0, want - share.reduce((a, b) => a + b, 0)).forEach(([, k]) => share[k]++);
  const rnd = random(2750), points = [];
  named.forEach(([id], k) => { const c = at(SEATS[id]); for (let i = 0; i < share[k]; i++) { const r = pitch * .56 * Math.sqrt(i + .5), a = i * 2.39996; points.push({ k, c, x: c[0] + r * Math.cos(a) + rnd() * .1, y: c[1] + r * Math.sin(a) }); } });
  for (let turn = 0; turn < 420; turn++) {
    const cells = new Map(), key = (x, y) => Math.floor(x / pitch) * 4096 + Math.floor(y / pitch);
    for (const p of points) { const q = key(p.x, p.y); if (cells.has(q)) cells.get(q).push(p); else cells.set(q, [p]); }
    for (const p of points) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of cells.get(key(p.x + a * pitch, p.y + b * pitch)) ?? []) {
      if (q === p) continue;
      const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || .01;
      if (d < pitch) { const f = (pitch - d) / d * .25; p.x += dx * f; p.y += dy * f; q.x -= dx * f; q.y -= dy * f; }
    }
    const pull = turn < 330 ? .006 : 0;
    for (const p of points) {
      p.x += (p.c[0] - p.x) * pull; p.y += (p.c[1] - p.y) * pull;
      for (const s of [[5, 0], [-5, 0], [0, 5], [0, -5]]) if (!land(p.x + s[0], p.y + s[1])) { p.x -= s[0] * .3; p.y -= s[1] * .3; }
    }
  }
  // the few still over the border walk towards their own county until they are home
  for (const p of points) for (let i = 0; i < 300 && !safe(p.x, p.y); i++) { p.x += (p.c[0] - p.x) * .02; p.y += (p.c[1] - p.y) * .02; }
  console.log(points.length, 'commas of', per, 'companies,', points.filter((p) => !land(p.x, p.y)).length, 'outside the border');
  return { per, pitch, marks: named.map((_, k) => points.filter((p) => p.k === k).map((p) => [close(p.x), close(p.y)])) };
}
save('map', { width: 1000, height: Math.round((north - 43.62) * unit), companies, medias: at([24.3513, 46.1637]).map(close), border: border.map((p) => p.map(close)), counties: named.map(([id]) => ({ id, seat: at(SEATS[id]).map(close) })), wide: crowd(1000, 8.2), phone: crowd(5000, 18) });
