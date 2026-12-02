---
name: ricks-clips-2d-studio
description: "End-to-end 100% code-driven 2D cartoon Shorts production studio in the viral Rick's Clips (@RicksClips3000) style using Remotion, SVG puppet rigs, Python procedural audio/SFX/music, word-synced kinetic subtitles, and high-CTR thumbnails. Covers all 7 pillars: Thumbnail, Hook, Visuals, Video/Animation, Effects, Audio, and Subtitles. Use whenever the user asks to make a 2D cartoon Short, Rick's Clips style video, animated historical/science explainer Short, or procedural animated video with voiceover, subtitles, SFX, and thumbnail."
metadata:
  version: "1.0.0"
  format: "1080x1920 @ 30fps (Shorts) + 1280x720 / 1080x1920 Thumbnails"
  stack: "Remotion + React/SVG + Python (edge-tts, numpy, scipy) + FFmpeg"
---

# Rick's Clips 2D Animation Studio (100% Code-Driven)

Build complete, broadcast-ready vertical 2D animated Shorts (`1080×1920 @ 30fps`) and high-CTR Thumbnails (`1280×720` & `1080×1920`) entirely in code — zero AI image/video generators, zero stock audio downloads.

Every video produced with this skill covers **7 integrated pillars**:
1. **Thumbnail** — High-contrast 16:9 & 9:16 code-rendered covers ([`references/thumbnail-design.md`](references/thumbnail-design.md))
2. **Hook & Script** — Paradox-first 6-beat viral formula ([`references/hook-and-script.md`](references/hook-and-script.md))
3. **Visuals (Hình ảnh)** — Flat 2D bean-head puppets + 4 measured lighting palettes + 3-layer comic world ([`references/visual-system.md`](references/visual-system.md))
4. **Video & Animation** — Remotion 30fps choreography, `smootherstep` camera glides, stop-frame QA & FFmpeg final packaging ([`references/effects-and-motion.md`](references/effects-and-motion.md))
5. **Effects (Hiệu ứng)** — Radial shock bursts, starburst callouts, cannon blasts, dust puffs, sweat drops, rubber stamp slams, confetti, impact shakes ([`references/effects-and-motion.md`](references/effects-and-motion.md))
6. **Audio (Âm thanh)** — Neural TTS (`edge-tts`) with millisecond `WordBoundary` sync + procedural pizzicato/march score + synced Foley SFX + sidechain ducking ([`references/audio-engine.md`](references/audio-engine.md))
7. **Subtitles (Phụ đề)** — Word-by-word kinetic Shorts captions with crisp Vietnamese/Latin display typography in the safe zone ([`references/subtitles-system.md`](references/subtitles-system.md))

---

## Core Production Pipeline (Audio-First, Stop-Frame Verified)

Always execute in this exact order — **never write scene timing before `timeline.json` exists, and never run a full MP4 render before visually inspecting stop-frame QA stills**.

### Step 1 — Research & Script (`Hook + 6-Beat Formula`)
Read [`references/hook-and-script.md`](references/hook-and-script.md).
- Pick a verifiable, surprising real-world story (historical oddity, physical cause-and-effect, or absurd true twist).
- Structure into 6–8 fast scenes (35–55s total, ~3.4–3.8 words/s in Vietnamese or ~3.8–4.2 words/s in English):
  1. **Paradox Hook (0–5s)**: impossible-sounding fact in line 1 + immediate visual flip.
  2. **Setting (5–12s)**: location badge + animated cast establishing shot.
  3. **Escalation / Dread (12–17s)**: storm/tension mood + comic expectations.
  4. **Signature Blue Shift (`"Nhưng sự thật là..."` / `"You see..."`, 17–22s)**: instant cut to deep navy-blue `#132248` spotlight + deadpan break.
  5. **Twist & Climax (22–34s)**: escalating physical/counting gag + snap-zoom + impact boom.
  6. **Reveal & Punchline Finale (34–45s)**: spotlight payoff + decisive visual closer (rubber stamp / scoreboard / loopable line).
- Save the declarative script + intentional comic pauses (`pause_after`) + SFX keyword cues into `src/videos/<slug>/story.json` (see [`templates/story.example.json`](templates/story.example.json)).

### Step 2 — Scaffold Episode Workspace
Run the scaffolder to copy the reusable 2D puppet rig, world layers, comic FX, subtitles, and thumbnail components into a fresh episode directory:
```bash
node <skill_dir>/scripts/scaffold_episode.mjs <slug>
```

### Step 3 — Synthesize Voiceover, Music, SFX & `timeline.json` (Audio First)
Read [`references/audio-engine.md`](references/audio-engine.md) and run:
```bash
python3 <skill_dir>/scripts/build_audio_from_story.py src/videos/<slug>/story.json
```
This generates:
- `public/<slug>/voice.wav` (clean high-passed narration)
- `public/<slug>/final_mix.wav` (48 kHz stereo master: voice + sidechain-ducked procedural score + word-anchored cartoon SFX)
- `src/videos/<slug>/data/timeline.json` (exact scene timestamps, 1–3 word caption chunks, keyword cue timestamps, and 30fps `mouthEnergy[]` for live lip-sync).

### Step 4 — Build 2D Scenes, Visuals, Effects & Kinetic Subtitles
Read [`references/visual-system.md`](references/visual-system.md), [`references/effects-and-motion.md`](references/effects-and-motion.md), and [`references/subtitles-system.md`](references/subtitles-system.md).
- Customize `src/videos/<slug>/components/Scenes.tsx` using `Character2D`, `WorldLayers`, and `ComicFX`, driving every visual pop, shake, lighting flip, and lip-sync directly from `timeline.json`.
- **Critical Performance Rule**: Never apply SVG `<feGaussianBlur>` over full-frame `1080×1920` groups on CPU renderers (causes a 20× slowdown). Use translucent sky-tinted atmospheric haze veils (`opacity: 0.12–0.28`) for depth separation instead.
- Register both the main vertical composition (`<Slug>Short`, `1080×1920 @ 30fps`) and Thumbnail compositions (`<Slug>Thumb16x9`, `1280×720` and `<Slug>Thumb9x16`, `1080×1920`) in `src/remotion/Root.tsx`.

### Step 5 — Generate Thumbnails & Stop-Frame Visual QA (Mandatory)
Read [`references/thumbnail-design.md`](references/thumbnail-design.md) and run:
```bash
node <skill_dir>/scripts/render_stills.mjs --comp <Slug>Short --out out/<slug>/stills \
  --thumb16 <Slug>Thumb16x9 --thumb9 <Slug>Thumb9x16
```
Visually inspect **every** rendered scene still and both thumbnails before rendering video. Verify:
- Zero text overflow inside comic cards, badges, or decrees.
- Clean vertical gap between character shoes/props (`y ≤ 1360`) and subtitles (`top: 1525`).
- Crisp Vietnamese/Latin diacritics (bundled `BeVietnamPro-Black.ttf` loaded via local CSS `@font-face`).
- Strong focal hierarchy and instant readability on both 16:9 and 9:16 thumbnails.

### Step 6 — Render Full 1080×1920 MP4 & Broadcast QC
Run:
```bash
bash <skill_dir>/scripts/render_final.sh <Slug>Short out/<slug>/<slug>.mp4
```
The script runs:
1. Remotion H.264 render (`--crf=18`, auto-detected CPU concurrency, local Chrome).
2. FFmpeg broadcast packaging (`libx264`, `yuv420p`, `bt709`, `+faststart`, `AAC 192k 48kHz stereo`).
3. Automated `ffprobe` stream check + `volumedetect` loudness check (target `mean_volume` `-19` to `-14 dB`, `max_volume <= -1.0 dB`) + 3×3 storyboard contact sheet extraction.

---

## Bundled Files Map

| Path | Purpose |
|---|---|
| `references/thumbnail-design.md` | 16:9 & 9:16 high-CTR Rick's Clips thumbnail rules |
| `references/hook-and-script.md` | Viral paradox hook & 6-beat story blueprint |
| `references/visual-system.md` | Bean-head puppet anatomy, 4 palettes, 3-layer world rules |
| `references/effects-and-motion.md` | Camera glides, comic FX catalog & CPU render optimization |
| `references/audio-engine.md` | TTS word boundaries, procedural music/SFX & ducking mix |
| `references/subtitles-system.md` | Kinetic 1–3 word captions, stroke hierarchy & Shorts safe zones |
| `scripts/scaffold_episode.mjs` | Scaffolds a new episode from `templates/` |
| `scripts/build_audio_from_story.py` | Parameterized TTS + music + SFX + `timeline.json` generator |
| `scripts/render_stills.mjs` | Single-bundle stop-frame QA & thumbnail renderer |
| `scripts/render_final.sh` | End-to-end Remotion + FFmpeg faststart + QC pipeline |
| `templates/*.tsx`, `templates/story.example.json` | Drop-in production React/TS/JSON building blocks |
