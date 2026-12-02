# AI Video Animation Studio — Agent Instructions

This repository integrates 16 open-source repositories for AI-agent video production, motion graphics, 3D scenes, anti-AI-slop design polish, and MP4 rendering.

## Installed Skills

All project skills live in `.agents/skills/` and are symlinked/installed into `.claude/skills/`:

- **Video & Motion Generation**:
  - `ricks-clips-2d-studio` (custom built-in skill) — 100% code-driven Rick's Clips 2D Shorts studio covering Thumbnail (16:9 & 9:16), Hook, Visuals, Video/Animation, Effects, Audio (TTS + procedural BGM/SFX), and Kinetic Subtitles
  - `huashu-motion` (`alchaincyf/huashu-motion`) — launch films & synthesized soundtracks (`npx om`)
  - `anything2explainer` (`Vincentwei1021/anything2explainer`) — narrated explainer videos in Remotion
  - `onetake` (`feitangyuan/onetake`) — continuous one-take camera HTML motion films
  - `lemo-opuscar` (`lemomo-ai/lemo-opuscar`) — 99 film styles in code
  - `anidoodle` (`alexgreensh/anidoodle`) — code-drawn illustrations, loops, and 2D/3D animations
  - `line-art-animation` (`JDhruv14/line-art-animation`) — hand-drawn SVG/TS characters (`kits/line-art-animation/`)
  - `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `slideshow`, `style-sampling`, `reverse-any-video`, `remotion-to-hyperframes`, `figma`, `media-use` (`heygen-com/hyperframes`) — HTML-to-MP4 authoring
  - `remotion-best-practices`, `remotion-create`, `remotion-render`, `remotion-captions`, `remotion-studio`, `remotion-elements`, `remotion-multimedia`, `remotion-maps`, `remotion-markup`, `remotion-saas`, `remotion-interactivity`, `remotion-docs`, `remotion-license`, `remotion-upgrade` (`remotion-dev/skills`)
- **Design Taste & Anti-AI-Slop Polish**:
  - `impeccable` (`pbakaus/impeccable`) — frame/UI polish + hooks
  - `design-taste-frontend` (`Leonxlnx/taste-skill`) — taste & art direction
  - `hallmark` (`Nutlope/hallmark`) — anti-AI-slop design discipline

## Libraries, MCP & Rendering

- **Npm libraries** (`package.json`): `gsap`, `three`, `remotion`, `@remotion/cli`, `@remotion/renderer`, `@remotion/media`, `hyperframes`, `@hyperframes/sdk`, `huashu-motion`, `impeccable`, `playwright-core`.
- **MCP Servers** (`.mcp.json`): `blender` (`uvx mcp-for-blender`, addon at `tools/blender-mcp/addon.py`) and `line-art-animation` (`node kits/line-art-animation/mcp/server.mjs`).
- **System tools**: `ffmpeg` for final MP4 encoding/muxing.
