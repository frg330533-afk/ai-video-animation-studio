# Pillar 7: Word-by-Word Kinetic Subtitles

## 1. Chunking & Timing Rules

- Pull exact `start` and `end` timestamps for every spoken word from `timeline.json` (`edge-tts` `WordBoundary`).
- Group words into crisp **1–3 word chunks** (`≤ 15` characters total, same segment, gap `< 0.22s`).
- Keep **solo punch numbers or twist words** (`80`, `81`, `1866`, `mốt?!`, proper nouns) in their own single-word punch frame at larger font size (`84px`) for maximum scroll-stopping impact.
- Hold each chunk `0.14s` past its last word (unless superseded by the next chunk) so fast viewers never miss short words.

## 2. Visual Hierarchy & Vietnamese Typography

- **Font**: Always bundle `BeVietnamPro-Black.ttf` (`font-weight: 900`) locally inside the episode's `assets/` folder and load via relative CSS `@font-face` (`url('./assets/BeVietnamPro-Black.ttf')`). Never rely on system fallback fonts — system fonts often misalign stacked Vietnamese diacritics (`ệ, ộ, ử, ẫ`).
- **Stroke & Shadow**:
  - `WebkitTextStroke: '14px #1E1528'`
  - `paintOrder: 'stroke fill'` (critical so the thick outline stays BEHIND the letterfill instead of eating the strokes!)
  - `textShadow: '0 8px 0 #1E1528, 0 14px 28px rgba(16, 12, 28, 0.55)'`
- **Active Word Highlighting**:
  - Inactive words in chunk: crisp white `#FFFFFF`
  - Active spoken word: comic golden yellow `#FFE44D`, scaled `1.10×` and lifted `-4px`
  - Alert / twist / danger words (configured via `alertWords` in `story.json`): vibrant crimson `#FF5260`
- **Word Spacing**: Use generous flex gap (`gap: '14px 26px'`) so thick `14px` strokes on adjacent words never bleed together.

## 3. YouTube Shorts / TikTok / Reels Safe Zone

- Canvas: `1080 × 1920`.
- Subtitle anchor: `top: 1525px` (`79.4%` height), `left: 60px`, `right: 60px`.
- Keeps a clean breathing gap below character shoes/props (`y ≤ 1360px`) AND stays safely above the bottom 15% mobile platform title/caption overlay (`y ≈ 1640–1920px`).
