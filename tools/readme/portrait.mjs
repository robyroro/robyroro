/**
 * Draws the header from the contributions of the last year, one comma for each. It runs
 * every day in .github/workflows/portrait.yml and needs nothing but Node:
 *
 *     GITHUB_TOKEN=... node tools/readme/portrait.mjs <login> <folder>
 *
 * If GitHub does not answer with a believable calendar the script stops with an error,
 * nothing is published and the portrait of the day before stays in place.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { portrait } from './scenes/portrait.mjs';

const [login, folder] = process.argv.slice(2);
if (!login || !folder || !process.env.GITHUB_TOKEN) throw new Error('Usage: GITHUB_TOKEN=... node portrait.mjs <login> <folder>');

const query = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
  totalContributions weeks { contributionDays { date contributionCount } } } } } }`;

async function calendar() {
  const answer = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables: { login } }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`);
  const { data, errors } = await answer.json();
  if (errors) throw new Error(errors.map((e) => e.message).join('; '));
  const { totalContributions, weeks } = data.user.contributionsCollection.contributionCalendar;
  const days = weeks.flatMap((w) => w.contributionDays.map((d) => [d.date, d.contributionCount]));
  const sum = days.reduce((s, d) => s + d[1], 0);
  if (days.length < 360 || !sum || sum !== totalContributions) throw new Error(`The calendar does not add up: ${days.length} days, ${sum} of ${totalContributions}`);
  return days;
}

let days;
for (let attempt = 1; !days; attempt++) {
  try { days = await calendar(); } catch (error) {
    if (attempt === 4) throw error;
    console.warn(`${error.message}. Trying again.`);
    await new Promise((next) => setTimeout(next, attempt * 15_000));
  }
}

mkdirSync(folder, { recursive: true });
for (const phone of [false, true]) for (const still of [false, true]) {
  writeFileSync(join(folder, `portrait${phone ? '-phone' : ''}${still ? '-still' : ''}.svg`), portrait({ days, phone, still }));
}
console.log(`${days.reduce((s, d) => s + d[1], 0)} contributions, ${days[0][0]} to ${days.at(-1)[0]}`);
