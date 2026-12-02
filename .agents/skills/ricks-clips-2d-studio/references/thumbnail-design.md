# Pillar 1: High-CTR Thumbnail System (`16:9` & `9:16`)

Thumbnails must be rendered directly from the same vector 2D character and world code as the video so the visual identity is 100% consistent — zero mismatch between cover and frame 1.

## Dual Output Formats

| Format | Dimensions | Use Case |
|---|---|---|
| **YouTube Landscape Thumbnail** | `1280 × 720` (`16:9`) | YouTube homepage, search, long-form / compilation, GitHub preview |
| **Shorts Cover / Vertical Poster** | `1080 × 1920` (`9:16`) | YouTube Shorts custom frame, TikTok cover, Reels cover |

## Visual CTR Formula (Rick's Clips Style)

1. **Instant Visual Paradox (≤ 1.5s read time)**:
   - Show the **before → after** or **impossible contrast** visually: e.g., `80 → 81?!` or a crowd of identical blue soldiers pointing at ONE smiling white-coated outsider.
2. **Maximum 2–4 Words of Giant Headline Text**:
   - Font: `BeVietnamPro-Black` (`weight: 900`), uppercase.
   - Thick dark plum ink stroke (`14–18px #1E1528`, `paintOrder: stroke fill`) + hard offset drop shadow (`0 10px 0 #1E1528`).
   - Color hierarchy: high-energy yellow `#FFE44D` or white `#FFFFFF` paired with alert crimson `#FF4D5A` on the twist number/word.
3. **Oversized Expressive Hero Face (35–45% of canvas)**:
   - Use `shocked`, `smug`, or `awkward` expression on the signature white bean-head puppet.
   - Place radial `ShockLines` behind the twist element or dramatic focal arrow pointing right at the visual gag.
4. **High-Contrast Color Separation**:
   - Warm sunlit golden sky (`#4A7BC7 → #FFD08A`) or dramatic deep navy spotlight (`#132248`) behind the white comic head so the silhouette pops even at `160px` mobile thumbnail width.
5. **Safe Zones**:
   - For `1280×720`: keep bottom-right corner (`x > 1060, y > 620`) free of critical text (YouTube duration badge sits there).
   - For `1080×1920`: keep top `140px` and bottom `340px` clear of critical cover text (Shorts title & engagement icons).

## Rendering Thumbnails in Code

Use `templates/Thumbnail.tsx` registered as `<Slug>Thumb16x9` and `<Slug>Thumb9x16`, then render via:
```bash
node .agents/skills/ricks-clips-2d-studio/scripts/render_stills.mjs \
  --thumb16 <Slug>Thumb16x9 --thumb9 <Slug>Thumb9x16 --out out/<slug>/thumbnails
```
