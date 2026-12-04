// Checks that a new edit isn't a copy of an earlier one.
// Usage: node scripts/variety.mjs src/<edit>.ts [--log past-edits.json]
//
// It reads the shot kinds of the edit (in order) and compares them with every
// edit in past-edits.json. Plain pictures and type cards (image, video, blue,
// paper, dark) are the shared style, so only the signature scenes count.
// Fails (exit 1) when:
//   - more than a third of the edit's signature scenes appear in one earlier edit
//   - 3 or more signature scenes run in the same order as in an earlier edit
//   - it opens or closes with the same signature scene as one of the last two edits
//   - it's a promo (3+ signature scenes) with fewer than 2 scene types never used before
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const args = process.argv.slice(2);
const logIdx = args.indexOf('--log');
const file = args.find((a, i) => !a.startsWith('--') && i !== logIdx + 1);
const logPath = logIdx >= 0 ? args[logIdx + 1] : path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'past-edits.json');
if (!file) {
  console.error('Usage: node scripts/variety.mjs src/<edit>.ts [--log past-edits.json]');
  process.exit(2);
}

const GENERIC = new Set(['image', 'video', 'blue', 'paper', 'dark']);

const src = fs.readFileSync(file, 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|[^:'"\\])\/\/.*$/gm, '$1');
const shots = [...src.matchAll(/\bkind:\s*['"](\w+)['"]/g)].map((m) => m[1]);
if (!shots.length) {
  console.error(`No shots found in ${file} (looked for kind: '...').`);
  process.exit(2);
}

const log = JSON.parse(fs.readFileSync(logPath, 'utf8'));
const self = path.basename(file);
const past = log.edits.filter((e) => !e.file || path.basename(e.file) !== self);

const sig = (list) => list.filter((k) => !GENERIC.has(k));
const lcs = (a, b) => {
  const d = Array.from({length: a.length + 1}, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]);
  return d[a.length][b.length];
};

const mine = sig(shots);
const mineSet = new Set(mine);
const fails = [];

console.log(`${file}: ${shots.length} shots`);
console.log(`  order:     ${shots.join(' > ')}`);
console.log(`  signature: ${[...mineSet].join(', ') || '(none)'}`);

for (const e of past) {
  const theirs = sig(e.shots);
  const shared = [...mineSet].filter((k) => theirs.includes(k));
  const ratio = mineSet.size ? shared.length / mineSet.size : 0;
  const run = lcs(mine, theirs);
  const line = `  vs ${e.name}: shares ${shared.length}/${mineSet.size} signature scenes${shared.length ? ` (${shared.join(', ')})` : ''}, ${run} in the same order`;
  console.log(line);
  if (ratio > 1 / 3) fails.push(`shares ${Math.round(ratio * 100)} % of its signature scenes with ${e.name} (limit 33 %)`);
  if (run >= 3) fails.push(`${run} signature scenes run in the same order as in ${e.name} (limit 2)`);
}

for (const e of past.slice(-2)) {
  const [first, last] = [shots[0], shots[shots.length - 1]];
  if (!GENERIC.has(first) && first === e.shots[0]) fails.push(`opens with '${first}', like ${e.name}`);
  if (!GENERIC.has(last) && last === e.shots[e.shots.length - 1]) fails.push(`closes with '${last}', like ${e.name}`);
}

const used = new Set(past.flatMap((e) => e.shots));
const fresh = [...mineSet].filter((k) => !used.has(k));
console.log(`  new scene types: ${fresh.join(', ') || '(none)'}`);
if (mineSet.size >= 3 && past.length && fresh.length < 2)
  fails.push(`only ${fresh.length} scene type(s) never used before; build at least 2 new ones for this client`);
if (mineSet.size < 3)
  console.log('  note: fewer than 3 signature scenes. Fine for a talking head; too flat for a promo (rule 4b).');

if (fails.length) {
  console.log('\nFAIL: this edit repeats an earlier video.');
  for (const f of fails) console.log(`  - ${f}`);
  process.exit(1);
}
console.log('\nPASS: different enough from every logged edit.');
