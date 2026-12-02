#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

PASS=0
WARN=0

ok()   { echo "  [OK]   $1"; PASS=$((PASS+1)); }
warn() { echo "  [WARN] $1"; WARN=$((WARN+1)); }

echo "=== AI Video Animation Studio: 16-Repo Health Check ==="

# 1. huashu-motion
[ -f ".agents/skills/huashu-motion/SKILL.md" ] && ok "1. huashu-motion skill (.agents/skills/huashu-motion)" || warn "1. huashu-motion skill missing"
# 2. anything2explainer
[ -f ".agents/skills/anything2explainer/SKILL.md" ] && ok "2. anything2explainer skill (.agents/skills/anything2explainer)" || warn "2. anything2explainer skill missing"
# 3. onetake
[ -f ".agents/skills/onetake/SKILL.md" ] && ok "3. onetake skill (.agents/skills/onetake)" || warn "3. onetake skill missing"
# 4. lemo-opuscar
[ -f ".agents/skills/lemo-opuscar/SKILL.md" ] && ok "4. lemo-opuscar skill (.agents/skills/lemo-opuscar)" || warn "4. lemo-opuscar skill missing"
# 5. anidoodle
[ -f ".agents/skills/anidoodle/SKILL.md" ] && ok "5. anidoodle skill (.agents/skills/anidoodle)" || warn "5. anidoodle skill missing"
# 6. line-art-animation
[ -f "kits/line-art-animation/mcp/server.mjs" ] && [ -e ".agents/skills/line-art-animation/SKILL.md" ] && ok "6. line-art-animation kit + skill + MCP" || warn "6. line-art-animation missing"
# 7. GSAP
node -e "require.resolve('gsap')" >/dev/null 2>&1 && ok "7. GSAP (npm package)" || warn "7. GSAP not installed in node_modules (run npm install)"
# 8. Three.js
node -e "require.resolve('three')" >/dev/null 2>&1 && ok "8. Three.js (npm package)" || warn "8. Three.js not installed in node_modules (run npm install)"
# 9. Blender MCP
[ -f "tools/blender-mcp/addon.py" ] && [ -f ".mcp.json" ] && ok "9. Blender MCP (tools/blender-mcp/addon.py + .mcp.json)" || warn "9. Blender MCP missing"
# 10. HyperFrames
[ -e "node_modules/.bin/hyperframes" ] && node --input-type=module -e "import.meta.resolve('@hyperframes/sdk')" >/dev/null 2>&1 && [ -f ".agents/skills/hyperframes/SKILL.md" ] && ok "10. HyperFrames (CLI/SDK + skills)" || warn "10. HyperFrames incomplete"
# 11. Remotion
node -e "require.resolve('remotion')" >/dev/null 2>&1 && ok "11. Remotion (npm package + src/remotion/)" || warn "11. Remotion not installed in node_modules (run npm install)"
# 12. Remotion Skills
[ -f ".agents/skills/remotion-best-practices/SKILL.md" ] && ok "12. Remotion Skills (.agents/skills/remotion-*)" || warn "12. Remotion Skills missing"
# 13. Impeccable
[ -f ".agents/skills/impeccable/SKILL.md" ] && node -e "require.resolve('impeccable/package.json')" >/dev/null 2>&1 && ok "13. Impeccable (skill + hooks + CLI)" || warn "13. Impeccable incomplete"
# 14. Taste Skill
[ -f ".agents/skills/design-taste-frontend/SKILL.md" ] && ok "14. Taste Skill (.agents/skills/design-taste-frontend)" || warn "14. Taste Skill missing"
# 15. Hallmark
[ -f ".agents/skills/hallmark/SKILL.md" ] && ok "15. Hallmark (.agents/skills/hallmark)" || warn "15. Hallmark missing"
# 16. FFmpeg
command -v ffmpeg >/dev/null 2>&1 && ok "16. FFmpeg ($(ffmpeg -version | head -n 1))" || warn "16. FFmpeg binary not found on PATH"

echo "=== Summary: $PASS passed, $WARN warnings ==="
[ "$WARN" -eq 0 ]
