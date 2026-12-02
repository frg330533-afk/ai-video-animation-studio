#!/usr/bin/env node
/**
 * Single-bundle stop-frame QA & Thumbnail renderer for ricks-clips-2d-studio.
 *
 * Examples:
 *   node render_stills.mjs --comp RicksClipsArmy81 --frames 95,174,285,452,600,760,996,1085,1245 --out out/stills
 *   node render_stills.mjs --thumb16 Army81Thumb16x9 --thumb9 Army81Thumb9x16 --out out/thumbnails
 */
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const args = process.argv.slice(2);
const getArg = (flag, fallback = null) => {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
};

const compId = getArg('--comp');
const framesArg = getArg('--frames', '');
const thumb16 = getArg('--thumb16');
const thumb9 = getArg('--thumb9');
const outDir = path.resolve(getArg('--out', 'out/stills'));
const scale = Number(getArg('--scale', '0.5'));
const entry = path.resolve(getArg('--entry', 'src/remotion/index.ts'));
const chrome =
  process.env.CHROME_BIN ||
  ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));

fs.mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({
  entryPoint: entry,
  publicDir: path.resolve('public'),
});

if (compId && framesArg) {
  const composition = await selectComposition({ serveUrl, id: compId, browserExecutable: chrome });
  const frameList = framesArg
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
  for (const frame of frameList) {
    const output = path.join(outDir, `${compId}_f${String(frame).padStart(4, '0')}.png`);
    await renderStill({ composition, serveUrl, output, frame, scale, browserExecutable: chrome });
    console.log(`Still -> ${output}`);
  }
}

for (const [label, id] of [
  ['thumbnail_16x9', thumb16],
  ['thumbnail_9x16', thumb9],
]) {
  if (!id) continue;
  const composition = await selectComposition({ serveUrl, id, browserExecutable: chrome });
  const output = path.join(outDir, `${label}.png`);
  await renderStill({ composition, serveUrl, output, frame: 0, scale: 1, browserExecutable: chrome });
  console.log(`Thumbnail -> ${output}`);
}
