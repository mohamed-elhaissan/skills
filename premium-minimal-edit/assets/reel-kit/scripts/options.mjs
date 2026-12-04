// Renders the option sets in src/choices.ts, so the user can pick by eye and by ear.
// usage: node scripts/options.mjs <outDir> [<setId> ...]     (no ids = every set)
// look sets  -> <outDir>/<id>.mp4 (versions side by side, labelled A B C, voice of A) and <id>.jpg (middle frame)
// sound sets -> <outDir>/<id>-A.mp4, <id>-B.mp4 ... (each version on its own, half size, with its own sound)
// run it from the kit folder (npm run options -- …)
import {bundle} from '@remotion/bundler';
import {getCompositions, renderMedia, renderStill} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';

const root = process.cwd();
const [outDir, ...ids] = process.argv.slice(2);
if (!outDir) {
  console.error('usage: node scripts/options.mjs <outDir> [<setId> ...]');
  process.exit(1);
}
mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: join(root, 'src/index.ts'), publicDir: join(root, 'public')});
const comps = await getCompositions(serveUrl);
const wanted = (id) => !ids.length || ids.includes(id);

const jobs = [];
for (const c of comps) {
  let m = c.id.match(/^Compare-(.+)$/);
  if (m && wanted(m[1]) && c.defaultProps?.kind === 'look') jobs.push({c, out: join(outDir, `${m[1]}.mp4`), still: join(outDir, `${m[1]}.jpg`), scale: 1});
  m = c.id.match(/^Option-(.+)-([A-Z])$/);
  if (m && wanted(m[1]) && c.defaultProps?.kind === 'sound') jobs.push({c, out: join(outDir, `${m[1]}-${m[2]}.mp4`), scale: 0.5});
}
if (!jobs.length) {
  console.error(`No option sets found${ids.length ? ` for ${ids.join(', ')}` : ''}. List them in src/choices.ts.`);
  process.exit(1);
}

for (const j of jobs) {
  await renderMedia({serveUrl, composition: j.c, codec: 'h264', crf: 20, scale: j.scale, outputLocation: j.out});
  console.log(j.out);
  if (j.still) {
    await renderStill({serveUrl, composition: j.c, frame: Math.floor(j.c.durationInFrames / 2), output: j.still, imageFormat: 'jpeg', jpegQuality: 85});
    console.log(j.still);
  }
}
