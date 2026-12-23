/**
 * Shrinks the product images of the website for the Recompensated scene. The images are
 * the ones the website shows. Needs sharp, which it borrows from the website repo:
 *
 *     node tools/readme/images.mjs ../RVPers
 */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const site = resolve(process.argv[2]);
const sharp = createRequire(pathToFileURL(`${site}/package.json`))('sharp');
mkdirSync(new URL('./data/', import.meta.url), { recursive: true });
const jobs = [['home', 1500], ['home-dark', 1500], ['account', 1500], ['cashout', 1500], ['phone-home', 780], ['phone-account', 780]];
await Promise.all(jobs.map(async ([name, width]) => {
  let image = sharp(`${site}/src/assets/work/recompensated-${name}.webp`);
  if (name.startsWith('phone')) image = image.extract({ left: 0, top: 0, width: 780, height: 1330 });
  const out = await image.resize(width).webp({ quality: 74, effort: 6, smartSubsample: true }).toBuffer();
  writeFileSync(new URL(`./data/recompensated-${name}.webp`, import.meta.url), out);
  console.log(name, Math.round(out.length / 1024), 'KB');
}));
const shade = await sharp(`${site}/public/brand/shade.webp`).webp({ quality: 86, effort: 6 }).toBuffer();
writeFileSync(new URL('./data/shade.webp', import.meta.url), shade);
console.log('shade', Math.round(shade.length / 1024), 'KB');
