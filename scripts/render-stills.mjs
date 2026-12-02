import path from 'node:path';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const root = process.cwd();
const outDir = path.join(root, 'out', 'stills');
fs.mkdirSync(outDir, { recursive: true });

const frames = [
  ['01_hook_80', 95],
  ['01_hook_81', 174],
  ['02_setting_march', 285],
  ['03_dread_cannon', 452],
  ['04_blueshift', 600],
  ['05_picnic_wine', 760],
  ['06_counting_boom', 996],
  ['07_reveal_austrian', 1085],
  ['08_finale_stamp', 1245],
];

const serveUrl = await bundle({
  entryPoint: path.join(root, 'src', 'remotion', 'index.ts'),
  publicDir: path.join(root, 'public'),
});

const composition = await selectComposition({
  serveUrl,
  id: 'RicksClipsArmy81',
  browserExecutable: '/usr/bin/google-chrome',
});

for (const [name, frame] of frames) {
  const output = path.join(outDir, `${name}.png`);
  await renderStill({
    composition,
    serveUrl,
    output,
    frame,
    scale: 0.5,
    browserExecutable: '/usr/bin/google-chrome',
  });
  console.log(`Rendered ${name} (frame ${frame}) -> ${output}`);
}
