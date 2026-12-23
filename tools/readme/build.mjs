/**
 * Draws the project scenes of the README into assets/readme/, each in four versions:
 * wide or phone, moving or still. Give names to draw only some of them:
 *
 *     node tools/readme/build.mjs [tamp glassrag ...]
 */
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';

const scenes = readdirSync(new URL('./scenes/', import.meta.url)).map((file) => file.replace('.mjs', '')).filter((name) => name !== 'portrait');
const names = process.argv.length > 2 ? process.argv.slice(2) : scenes, folder = new URL('../../assets/readme/', import.meta.url);
mkdirSync(folder, { recursive: true });
for (const name of names) {
  const scene = (await import(`./scenes/${name}.mjs`))[name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())];
  for (const phone of [false, true]) for (const still of [false, true]) {
    writeFileSync(new URL(`${name}${phone ? '-phone' : ''}${still ? '-still' : ''}.svg`, folder), scene({ phone, still }));
  }
  console.log(name);
}
