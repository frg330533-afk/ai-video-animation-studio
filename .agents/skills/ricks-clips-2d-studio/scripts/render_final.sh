#!/usr/bin/env bash
# End-to-end Rick's Clips 2D Short final renderer + FFmpeg broadcast packaging + QC
# Usage: bash render_final.sh <CompositionId> <output.mp4> [entry=src/remotion/index.ts]
set -euo pipefail

COMP_ID="${1:?Usage: render_final.sh <CompositionId> <output.mp4> [entry]}"
OUT_MP4="${2:?Usage: render_final.sh <CompositionId> <output.mp4> [entry]}"
ENTRY="${3:-src/remotion/index.ts}"

mkdir -p "$(dirname "$OUT_MP4")"
RAW_MP4="${OUT_MP4%.mp4}.raw.mp4"
SHEET_PNG="${OUT_MP4%.mp4}_storyboard.png"

CORES="$(nproc 2>/dev/null || echo 2)"
CHROME_BIN="${CHROME_BIN:-$(command -v google-chrome || command -v chromium || command -v chromium-browser || true)}"
CHROME_ARG=()
if [ -n "$CHROME_BIN" ]; then
  CHROME_ARG=(--browser-executable="$CHROME_BIN")
fi

echo "==> [1/3] Rendering ${COMP_ID} via Remotion (concurrency=${CORES})..."
npx remotion render "$ENTRY" "$COMP_ID" "$RAW_MP4" \
  --codec=h264 \
  --crf=18 \
  --pixel-format=yuv420p \
  --audio-codec=aac \
  --audio-bitrate=192k \
  --concurrency="$CORES" \
  "${CHROME_ARG[@]}"

echo "==> [2/3] Packaging broadcast MP4 (yuv420p, bt709, +faststart, AAC 192k 48kHz)..."
ffmpeg -y -loglevel error -i "$RAW_MP4" \
  -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -color_range tv -colorspace bt709 \
  -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -movflags +faststart \
  "$OUT_MP4"
rm -f "$RAW_MP4"

echo "==> [3/3] Running ffprobe + loudness QC + 3x3 storyboard sheet..."
ffprobe -hide_banner -v error \
  -show_entries format=duration,size,bit_rate \
  -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels \
  "$OUT_MP4"

ffmpeg -i "$OUT_MP4" -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" || true

DURATION="$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$OUT_MP4")"
FPS_STEP="$(python3 -c "print(max(0.1, float('$DURATION') / 9.5))")"
ffmpeg -y -loglevel error -i "$OUT_MP4" \
  -vf "fps=1/${FPS_STEP},scale=360:640,tile=3x3:padding=10:color=#141B33" \
  -frames:v 1 "$SHEET_PNG" || true

echo "DONE: $OUT_MP4 (storyboard: $SHEET_PNG)"
