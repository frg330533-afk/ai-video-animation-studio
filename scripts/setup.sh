#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> [1/5] Installing Node.js dependencies (Remotion, HyperFrames, GSAP, Three.js, huashu-motion, Impeccable)..."
npm install

echo "==> [2/5] Installing Line-Art Animation kit dependencies..."
if [ -f "kits/line-art-animation/package.json" ]; then
  (cd kits/line-art-animation && npm install)
fi

echo "==> [3/5] Checking FFmpeg..."
if ! command -v ffmpeg >/dev/null 2>&1; then
  if command -v apt-get >/dev/null 2>&1; then
    echo "Installing ffmpeg via apt-get..."
    sudo apt-get update -qq && sudo apt-get install -y ffmpeg
  elif command -v brew >/dev/null 2>&1; then
    echo "Installing ffmpeg via Homebrew..."
    brew install ffmpeg
  else
    echo "WARNING: ffmpeg not found. Please install ffmpeg manually (https://ffmpeg.org/download.html)."
  fi
else
  echo "OK: $(ffmpeg -version | head -n 1)"
fi

echo "==> [4/5] Checking Python / uv / mcp-for-blender..."
if command -v uv >/dev/null 2>&1; then
  echo "OK: uv $(uv --version)"
else
  echo "NOTE: Install uv (https://docs.astral.sh/uv/) to run 'uvx mcp-for-blender'."
fi

if [ ! -d ".venv" ] && command -v python3 >/dev/null 2>&1; then
  echo "Creating Python .venv and installing requirements.txt..."
  python3 -m venv .venv
  .venv/bin/pip install --upgrade pip -q
  .venv/bin/pip install -r requirements.txt -q || echo "NOTE: Some Python packages in requirements.txt failed to install; check output."
fi

echo "==> [5/5] Running doctor check..."
bash scripts/doctor.sh
