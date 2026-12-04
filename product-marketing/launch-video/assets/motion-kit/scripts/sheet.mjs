// Contact sheet of a spec without a full render: two stills per beat (as a word lands, and just
// before the beat leaves), tiled into one image when ffmpeg is on PATH (or set FFMPEG=<path>).
// usage: node scripts/sheet.mjs <spec.json> <outDir> [--frames 12,40,...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [specPath, outDir = 'out/sheet', ...rest] = process.argv.slice(2);
if (!specPath) {
  console.error('usage: node scripts/sheet.mjs <spec.json> <outDir> [--frames a,b,c]');
  process.exit(1);
}
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
const fps = spec.fps ?? 30;
let frames = [];
const fi = rest.indexOf('--frames');
if (fi >= 0) frames = rest[fi + 1].split(',').map(Number);
else {
  let at = 0;
  for (const b of spec.beats) {
    const len = Math.max(6, Math.round(b.dur * fps));
    frames.push(at + Math.min(len - 1, Math.round(len * 0.45)), at + len - 4);
    at += len;
  }
}
mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: join(root, 'src/index.ts'), publicDir: join(root, 'public')});
const composition = await selectComposition({serveUrl, id: 'LaunchVideo', inputProps: spec});
const files = [];
for (const [i, fr] of frames.entries()) {
  const output = resolve(outDir, `s${String(i).padStart(3, '0')}.jpg`);
  await renderStill({serveUrl, composition, frame: Math.min(fr, composition.durationInFrames - 1), output, imageFormat: 'jpeg', jpegQuality: 80, inputProps: spec, scale: 0.5});
  files.push(output);
}
console.log(`${files.length} stills in ${outDir}`);
const ff = process.env.FFMPEG || 'ffmpeg';
const cols = composition.width > composition.height ? 4 : 6;
const rows = Math.ceil(files.length / cols);
try {
  execFileSync(ff, ['-v', 'error', '-y', '-i', join(outDir, 's%03d.jpg'), '-vf', `tile=${cols}x${rows}:padding=6:color=gray`, '-frames:v', '1', join(outDir, 'sheet.jpg')]);
  console.log(`sheet: ${join(outDir, 'sheet.jpg')}`);
} catch {
  console.log('ffmpeg not found (set FFMPEG=<path>): look at the single stills instead.');
}
