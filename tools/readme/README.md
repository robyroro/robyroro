# How the profile page is drawn

GitHub shows a README without scripts, styles or fonts. An image may still move on its own, so every drawing is one SVG animated with SMIL, and its text is made of outlines.

Each drawing has four versions: wide and phone, moving and still. `<picture>` in the README picks one by the width of the window and by the reader’s motion setting.

| File | What it does |
| --- | --- |
| `svg.mjs` | Commas, text and motion, shared by all drawings. |
| `scenes/` | One file for each drawing. |
| `data/` | The numbers, outlines and images behind them. |
| `build.mjs` | Draws the projects into `assets/readme/`. |
| `portrait.mjs` | Draws the header from the contribution calendar, every day, through `.github/workflows/portrait.yml`. The result is kept on the branch `portrait`. |
| `collect.mjs`, `glyphs.py`, `images.mjs` | Copy data, letters and images from the website’s repository. Needed only when those change. |

After changing a scene:

```sh
node tools/readme/build.mjs tamp
```

Node 20 or newer is enough, there is nothing to install.

## Rules

- One comma is one row of data. If the caption says 862 runs, there are 862 commas.
- The attributes of an element describe the finished picture. Motion is added on top, so the still version is the same file without it.
- Movements hang on one clock, `<set id="m">`, and are short. An animation that lasts for the whole loop costs time even while nothing moves.
- Only translate, scale, rotate and opacity move many things at once. `animateMotion` is slow in Safari.
- Red is for the comma in the name and for what went wrong.

## Sources

- Contributions: GitHub’s GraphQL API. Above 3,000 a year one comma stands for several, and the drawing says how many.
- glassrag, Tamp and Lost in Locale: the published results, linked in the README.
- Companies: Trade Register (ONRC) data on data.gov.ro, 3 December 2026, CC BY 4.0. The outline of Romania is Natural Earth, public domain.
- romania-mcp: answers recorded on 23 December 2026.
- Shade: the list of click identifiers in [project-ghost](https://github.com/robyroro/project-ghost).
- Letters: Besley, Schibsted Grotesk and Cascadia Mono, under the SIL Open Font License 1.1.
