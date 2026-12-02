# Pillar 6: 100% Code-Driven Audio Engine

Every element of the soundtrack is synthesized programmatically by `scripts/build_audio_from_story.py` from a declarative `story.json` file.

## 1. Neural Voiceover + Millisecond Word Boundaries

- Engine: `edge-tts >= 7.4.2` (`boundary="WordBoundary"`).
- Recommended voices:
  - Vietnamese Male (storyteller): `vi-VN-NamMinhNeural` (`rate: "+10%".."+13%"`)
  - Vietnamese Female: `vi-VN-HoaiMyNeural`
  - English Male (Rick's Clips energy): `en-US-AndrewNeural` or `en-US-BrianNeural`
- **Segment-by-Segment Synthesis**: Synthesize each beat individually, trim trailing dead air (`last_word_end + 140ms`, 12ms fade-out), and insert the exact intentional `pause_after` silence so comedic timing lands on the millisecond.
- **High-Pass & Normalize**: Apply 85 Hz Butterworth high-pass filter and normalize clean peak to `0.84` so voice sits front-and-center.
- **Live Lip-Sync Envelope**: Compute per-frame (30 fps) RMS energy `mouthEnergy[frame]` (`0.0 – 1.0`) directly from the mono voice track and write it to `timeline.json`.

## 2. Procedural Multi-Section Music Score (`numpy` + `scipy`)

No stock music files required. Synthesize a playful quirky orchestral bed (`116 BPM` default) that tracks every mood change in `story.json`:
- `golden` / `day` (`march`): Bouncy C-major pizzicato strings + warm bassoon bassline + crisp offbeat snare taps.
- `storm` (`dread`): Tense chromatic A2–Bb2–Ab2 bassoon + nervous staccato high pizzicato pulse.
- `blueshift` (`sparse`): Instant **total musical drop-out** for `1.1s` right on `"Nhưng sự thật là..."` followed by minimal dry bass plucks.
- `picnic` (`cheerful`): Breezy Alpine C–F–G–C plucked chords + gentle vibrato flute melody.
- `twist` silence cutout: Drop music cleanly `-0.10s` to `+0.95s` around major Vine-boom twists so the shock punch lands hard!

## 3. Word-Anchored Cartoon Foley SFX

Available built-in procedural SFX types for `story.json` (`sfxCues`):
- `whoosh` — Bandpass-swept air rush for scene transitions
- `pop` — Pitch-swept cartoon bubble pop for numbers/badges (`80`, `79`, `80`)
- `vine_boom` — Tanh-saturated pitch-drop sub impact (`128 Hz → 38 Hz`) for dramatic twists (`81?!`)
- `record_scratch` — Chirped bandpass vinyl scratch for comedic interruptions
- `footstep` — Rhythmic marching boot thud + gravel burst
- `cannon` — Low-passed explosion rumble + crisp muzzle crack
- `glass_clink` — Four-partial metallic/glass ring (`2480 / 4120 / 6390 / 8820 Hz`)
- `stamp_slam` — Heavy wooden rubber-stamp thump + paper slap
- `chime` — Bright 4-note major arpeggio for endings

## 4. Broadcast Mix & Sidechain Ducking

- Compute smooth speech activity detector (`80ms` RMS window low-passed at `4 Hz`).
- Automatically duck music bed to `0.23` under active speech and swell smoothly to `0.50` in pauses.
- Keep SFX scaled at `~0.72` stereo panned (`pan: 0.4–0.6`) so sound effects punch without ever burying the narrator.
- Apply gentle `tanh` soft-limiter ceiling at `0.92` (`-1.5 dB` max peak, `-16` to `-18 dB` mean volume).
