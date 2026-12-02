#!/usr/bin/env node
/**
 * Scaffolds a fresh Rick's Clips 2D episode workspace from the skill templates.
 * Usage: node scaffold_episode.mjs <slug>
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const slug = process.argv[2];
if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error('Usage: node scaffold_episode.mjs <lowercase-slug>');
  process.exit(1);
}

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const tplDir = path.resolve(scriptDir, '..', 'templates');
const root = process.cwd();
const epDir = path.join(root, 'src', 'videos', slug);
const compDir = path.join(epDir, 'components');
const dataDir = path.join(epDir, 'data');
const assetsDir = path.join(epDir, 'assets');

for (const d of [epDir, compDir, dataDir, assetsDir]) {
  fs.mkdirSync(d, { recursive: true });
}

for (const file of ['Character2D.tsx', 'WorldLayers.tsx', 'ComicFX.tsx', 'Subtitles.tsx', 'Thumbnail.tsx']) {
  fs.copyFileSync(path.join(tplDir, file), path.join(compDir, file));
}

// Write story.json template with updated slug
const storyTpl = JSON.parse(fs.readFileSync(path.join(tplDir, 'story.example.json'), 'utf8'));
storyTpl.slug = slug;
fs.writeFileSync(path.join(epDir, 'story.json'), JSON.stringify(storyTpl, null, 2) + '\n');

// Copy BeVietnamPro fonts if present in repo
const fontCandidates = [
  path.join(root, 'public', 'ricks-clips-army81'),
  path.join(root, 'src', 'videos', 'ricks-clips-army81', 'assets'),
];
for (const fc of fontCandidates) {
  if (fs.existsSync(fc)) {
    for (const f of fs.readdirSync(fc)) {
      if (f.endsWith('.ttf')) {
        fs.copyFileSync(path.join(fc, f), path.join(assetsDir, f));
      }
    }
    break;
  }
}

fs.writeFileSync(
  path.join(epDir, 'styles.css'),
  `@font-face {\n  font-family: 'BeVietnamPro';\n  src: url('./assets/BeVietnamPro-Bold.ttf') format('truetype');\n  font-weight: 700;\n}\n@font-face {\n  font-family: 'BeVietnamPro';\n  src: url('./assets/BeVietnamPro-ExtraBold.ttf') format('truetype');\n  font-weight: 800;\n}\n@font-face {\n  font-family: 'BeVietnamPro';\n  src: url('./assets/BeVietnamPro-Black.ttf') format('truetype');\n  font-weight: 900;\n}\n`
);

console.log(`Scaffolded episode "${slug}" at ${epDir}`);
console.log('Next steps:');
console.log(`  1. Edit ${path.relative(root, path.join(epDir, 'story.json'))}`);
console.log(`  2. Run: python3 ${path.relative(root, path.join(scriptDir, 'build_audio_from_story.py'))} src/videos/${slug}/story.json`);
console.log(`  3. Author scenes in src/videos/${slug}/components/Scenes.tsx and register in src/remotion/Root.tsx`);
