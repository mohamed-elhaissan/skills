// Renders a handful of single frames from one composition with a single bundle, to check an edit without a full render.
// usage: node scripts/stills.mjs <CompositionId> <outDir> <frame> [<frame> ...]
// writes <outDir>/f<frame>.jpg
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
// run it from the kit folder (npm run stills -- …)
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';

const root = process.cwd();
const [id, outDir, ...frames] = process.argv.slice(2);
if (!id || !outDir || frames.length === 0) {
  console.error('usage: node scripts/stills.mjs <CompositionId> <outDir> <frame> [<frame> ...]');
  process.exit(1);
}
mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: join(root, 'src/index.ts'), publicDir: join(root, 'public')});
const composition = await selectComposition({serveUrl, id});
for (const fr of frames.map(Number)) {
  const output = join(outDir, `f${fr}.jpg`);
  await renderStill({serveUrl, composition, frame: fr, output, imageFormat: 'jpeg', jpegQuality: 85});
  console.log(output);
}
