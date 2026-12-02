# Pillar 3: Visual System (Characters, Palettes & 3-Layer World)

## 1. Signature 2D Bean-Head Puppet (`Character2D.tsx`)

- **Silhouette**: Organic cream-white bean head (`#FAF8F5`, aspect `h/w ≈ 0.93`, narrower chin, gently tapered crown) with a soft crescent cel-shadow (`#E7E0D8`) on the shadow side.
- **Comic Ink Outlines**: Always dark plum `#201628` (never pure sterile `#000000`), `4.5–5.2px` on heads/torsos, `3.0–3.8px` on props and secondary details.
- **No Anime Clichés**: No pink blush circles, no white sparkle dots inside pupils. Expressiveness comes strictly from crisp oval/curved eyes, bold eyebrows, and snappy mouth shapes.
- **Proportions**: Total height ≈ `3.5` head-heights. Tapered comic stick limbs (`strokeWidth: 9.5–11px` with colored inner stroke on legs), ink-dot/mitten hands (`r = 7.5px`), crisp boots.
- **Grounded Contact Shadow**: Every standing or sitting character casts a soft deep violet-blue elliptical shadow (`rgba(32, 22, 54, 0.28)`) directly under their boots — characters never float.
- **Micro-Animation Craft**:
  - **2-Frame Head Anticipation**: Head bounce/tilt leads torso motion by `+2 frames` (`Math.sin((frame + 2) * ...)`).
  - **2-Frame Quantized Lip-Sync**: Mouth swaps every 2 frames (`Math.floor(frame / 2)`) driven by real `mouthEnergy[frame]` from `timeline.json`.
  - **Speech-Gated Blinking**: Deterministic natural blinks every ~95–105 frames, strictly disabled when `isSpeaking === true`, `expression === 'shocked'`, or `expression === 'wink'`.
- **Distinct Silhouettes for Cast**: Distinguish roles instantly through color + headgear + facial hair (e.g., royal blue coat + shako vs. taller red-plume shako + mustache vs. ivory-white & gold coat + peaked feather cap).

## 2. Four Measured Lighting Palettes (`WorldLayers.tsx`)

Never use crushed `#000000` shadows or muddy brown shading. Pair **warm sunlit surfaces** with **cool violet-blue shadows**:

| Mode | Sky Gradient | Shadow Tone | When to Use |
|---|---|---|---|
| `golden` | `#4A7BC7 → #8CB6E8 → #FFD08A` | `#3A3E6B` | Hook, warm spotlight reveal, uplifting finale |
| `day` | `#4A83D4 → #7BB6F0 → #D6EEFF` | `#384A7A` | Establishing scenes, marching, sunny outdoor gags |
| `storm` | `#242340 → #3C3761 → #6C5478` | `#1D1833` | Dread, disaster, battle expectations, tension |
| `blueshift` | `#101B38 → #182A54 → #25417A` | `#101B3A` | Signature `"Nhưng sự thật là..."` / `"You see..."` explanation break |

## 3. Three-Layer Depth Composition

1. **Layer 3 (Far Sky & Distant Silhouette)**: Sky gradient, backlit sun halo, drifting comic clouds, low-contrast far horizon peaks (no harsh outline).
2. **Layer 2 (Midground Set & Landmarks)**: Cel-shaded snow peaks, rolling hills, architectural landmarks (castles, villages, bridges, trees), moving at `0.35–0.55×` camera parallax.
3. **Layer 1 (Stage, Characters & Hero Props)**: Cobble/trail/meadow ground (`y = 1215–1295`), characters (`y = 1255–1360`), foreground props (crates, campfire, suitcases), and floating comic callout cards (`y = 300–640`).
