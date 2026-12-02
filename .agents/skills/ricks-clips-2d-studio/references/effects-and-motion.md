# Pillars 4 & 5: Video Choreography, Camera & Comic Effects

## 1. Camera Choreography (`CameraRig`)

The frame should **never sit completely static**. Every shot stays alive through smooth, intentional studio camera movement:

- **Smootherstep Dolly Glides**: Use quintic `smootherstep(t) = t³(t(6t - 15) + 10)` over `0.5s – 1.2s` to glide from wide establishing views into character close-ups instead of jarring hard cuts inside a scene.
- **Continuous Drift**: Add gentle forward drift (`+0.012` to `+0.022` zoom/sec) on every hold.
- **Punch-Zoom + Micro-Tilt on Twists**: On major twist words (`81?!`, `TÁM MỐT?!`), glide zoom `+0.18–0.36`, roll camera `±3.5°–4.5°`, and trigger damped camera shake (`amp = 18–24px`, decaying over `0.38–0.52s`).
- **Scene Transitions**: Use crisp cubic whip-in slides (`65px` over `0.16s`) between narrative scenes; use an **instant hard cut** into `blueshift` (`"Nhưng sự thật là..."`) for comedic contrast.

## 2. Procedural Comic FX Catalog (`templates/ComicFX.tsx`)

| Effect | Component | Visual Trigger |
|---|---|---|
| **Radial Shock Burst** | `ShockLines` | Behind character on shocking reveal (`81?!`, `TÁM MỐT?!`) |
| **Pop-In Callout Badge** | `ComicBadge` | Key numbers/labels with hard `#1E1528` offset shadow & spring bounce |
| **Comic Onomatopoeia Starburst** | `StarburstCallout` | Synced to SFX (`BÙM!!`, `KENG!!`, `CỘP!!`) |
| **Footstep Dust Puffs** | `DustPuff` | Pulsing under boots during marching cycles |
| **Fiery Radial Muzzle Blast** | `CannonFlash` | SVG `<radialGradient>` + spiky 2-layer comic flame (no flat opaque circles!) |
| **Rubber Stamp Slam** | `StampSlam` | Drops from `scale 2.4 → 1.0` with camera shake on verdict/resolution |
| **Celebratory Confetti** | `ConfettiRain` | Rotating multi-color outlined rectangles on punchline/victory |
| **Floating Music Notes** | `MusicNotes` | Rising faded `♪ / ♫` during relaxed/comic scenes |

## 3. CPU Render Optimization Rules

- **NEVER use SVG `<feGaussianBlur>` on large full-frame groups (`> 500×500`)** when rendering in headless software Chromium — CPU Gaussian blur slows Remotion from ~2.5 minutes to ~40 minutes per Short!
- Instead, create crisp close-up background separation using a **zero-cost atmospheric depth veil**: a translucent `<rect fill={p.skyMid} opacity={0.14..0.28} />` placed between Layer 2 (far world) and Layer 1 (characters).
- Keep `--concurrency` ≤ available CPU cores (`nproc`).
- Always encode final delivery with FFmpeg `-c:v libx264 -pix_fmt yuv420p -color_range tv -colorspace bt709 -movflags +faststart` for universal playback on YouTube Shorts, iOS, Android, and desktop browsers.
