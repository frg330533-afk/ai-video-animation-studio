#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> [1/3] Synthesizing Vietnamese voiceover, word timings, music score & SFX..."
if [ -x "$HOME/.venvs/a2e/bin/python" ]; then
  "$HOME/.venvs/a2e/bin/python" src/videos/ricks-clips-army81/audio/build_audio.py
else
  python3 src/videos/ricks-clips-army81/audio/build_audio.py
fi

echo "==> [2/3] Rendering 1080x1920 @ 30fps 2D animation with Remotion..."
mkdir -p out
CHROME_BIN="${CHROME_BIN:-$(command -v google-chrome || command -v chromium || command -v chromium-browser || true)}"
CHROME_ARG=()
if [ -n "$CHROME_BIN" ]; then
  CHROME_ARG=(--browser-executable="$CHROME_BIN")
fi

npx remotion render src/remotion/index.ts RicksClipsArmy81 out/ricks-clips-army81.mp4 \
  --codec=h264 \
  --crf=18 \
  --pixel-format=yuv420p \
  --audio-codec=aac \
  --audio-bitrate=192k \
  "${CHROME_ARG[@]}"

echo "==> [3/3] Verifying output MP4 with ffprobe..."
ffprobe -hide_banner -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels out/ricks-clips-army81.mp4
