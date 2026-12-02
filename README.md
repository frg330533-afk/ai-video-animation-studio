# AI Video Animation Studio

Không gian làm việc hợp nhất **16 repository GitHub mã nguồn mở** phục vụ AI Agent (Claude Code, Codex, Antigravity, Cursor, ...) tự động thiết kế, lập trình, tạo hiệu ứng 2D/3D, tinh chỉnh thẩm mỹ và xuất video MP4.

## Tổng quan 16 repository đã tích hợp

| # | Công cụ / Repo | Nguồn GitHub | Cách cài đặt trong dự án |
|---|---|---|---|
| 1 | **huashu-motion** | [alchaincyf/huashu-motion](https://github.com/alchaincyf/huashu-motion) | Skill tại `.agents/skills/huashu-motion` + package `huashu-motion` (`om`) trong `package.json` |
| 2 | **anything2explainer** | [Vincentwei1021/anything2explainer](https://github.com/Vincentwei1021/anything2explainer) | Skill + Remotion template tại `.agents/skills/anything2explainer` + deps Python trong `requirements.txt` |
| 3 | **onetake** | [feitangyuan/onetake](https://github.com/feitangyuan/onetake) | Skill, motion lib, looks, oracle scripts tại `.agents/skills/onetake` |
| 4 | **Lemo-Opuscar** | [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) | Skill + setup script tại `.agents/skills/lemo-opuscar` |
| 5 | **anidoodle** | [alexgreensh/anidoodle](https://github.com/alexgreensh/anidoodle) | Skill + code-art engine tại `.agents/skills/anidoodle` |
| 6 | **line-art-animation** | [JDhruv14/line-art-animation](https://github.com/JDhruv14/line-art-animation) | Bộ kit đầy đủ tại `kits/line-art-animation/`, symlink skill & MCP server trong `.mcp.json` |
| 7 | **GSAP** | [greensock/GSAP](https://github.com/greensock/GSAP) | Package `gsap` trong `package.json` |
| 8 | **Three.js** | [mrdoob/three.js](https://github.com/mrdoob/three.js) | Package `three` & `@types/three` trong `package.json` |
| 9 | **Blender MCP** | [ahujasid/mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) | Addon `tools/blender-mcp/addon.py` + server `uvx mcp-for-blender` trong `.mcp.json` |
| 10 | **HyperFrames** | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | Packages `hyperframes` + `@hyperframes/sdk`, starter tại `src/hyperframes/index.html`, và 9 Core Skills |
| 11 | **Remotion** | [remotion-dev/remotion](https://github.com/remotion-dev/remotion) | Packages `remotion`, `@remotion/cli`, `@remotion/renderer`, `@remotion/media` + starter `src/remotion/` |
| 12 | **Remotion Skills** | [remotion-dev/skills](https://github.com/remotion-dev/skills) | 14 skills chuẩn tại `.agents/skills/remotion-*` (symlink sang `.claude/skills/`) |
| 13 | **Impeccable** | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Skill + agents + hooks (`.claude/`, `.codex/`, `.agents/`) + package `impeccable` |
| 14 | **Taste Skill** | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Skill `design-taste-frontend` tại `.agents/skills/design-taste-frontend` |
| 15 | **Hallmark** | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | Skill `hallmark` tại `.agents/skills/hallmark` |
| 16 | **FFmpeg** | [FFmpeg/FFmpeg](https://github.com/FFmpeg/FFmpeg) | Kiểm tra/cài đặt tự động binary `ffmpeg` qua `scripts/setup.sh` và `scripts/doctor.sh` |

## Cài đặt nhanh sau khi clone

```bash
chmod +x scripts/setup.sh scripts/doctor.sh
./scripts/setup.sh
```

Lệnh này sẽ:
1. Cài toàn bộ dependencies Node.js (`npm install`) và bộ kit `kits/line-art-animation/`.
2. Kiểm tra hoặc cài đặt `ffmpeg` cho xuất MP4.
3. Tạo môi trường Python `.venv` với `edge-tts==7.2.8`, `numpy`, `pillow`, `scipy`, `mcp-for-blender`.
4. Chạy `scripts/doctor.sh` để xác nhận đủ 16/16 công cụ.

## Skill tùy chỉnh: `ricks-clips-2d-studio` (7 thành phần 100% bằng code)

Skill đầy đủ nằm tại [`.agents/skills/ricks-clips-2d-studio/`](.agents/skills/ricks-clips-2d-studio/SKILL.md) (đã symlink sẵn sang `.claude/skills/ricks-clips-2d-studio`), tự động hóa toàn bộ quy trình làm video hoạt hình 2D phong cách **Rick's Clips**:
1. **Thumbnail** (`1280×720` 16:9 & `1080×1920` 9:16)
2. **Hook & Kịch bản** (công thức nghịch lý 6 nhịp)
3. **Hình ảnh 2D** (nhân vật đầu hạt đậu viền mực tím, 4 bảng ánh sáng, bối cảnh 3 lớp parallax)
4. **Video & Hoạt ảnh** (Remotion `1080×1920 @ 30fps`, `smootherstep` camera glide, stop-frame QA, FFmpeg `yuv420p + faststart`)
5. **Hiệu ứng** (`ShockLines`, `ComicBadge`, `StarburstCallout`, `StampSlam`, `ConfettiRain`, impact shake)
6. **Âm thanh** (TTS `edge-tts` mốc từng từ + nhạc nền pizzicato/hành quân + SFX tự tổng hợp bằng `numpy`/`scipy` + sidechain ducking)
7. **Phụ đề** (word-by-word kinetic Shorts captions phông `Be Vietnam Pro Black`)

## Các lệnh thường dùng

```bash
npm run doctor              # Kiểm tra trạng thái cả 16 repo
npm run typecheck           # Kiểm tra TypeScript (Remotion)
npm run studio              # Mở Remotion Studio
npm run render:army81       # Xuất trọn bộ video mẫu Rick's Clips 2D (1080x1920 @ 30fps)
npm run stills:army81       # Xuất 9 ảnh kiểm duyệt (stop-frame QA)
npm run render:remotion     # Xuất video mẫu Remotion -> out/showcase-remotion.mp4
npm run hyperframes:preview # Xem trước video HyperFrames
npm run hyperframes:render  # Xuất video mẫu HyperFrames -> out/showcase-hyperframes.mp4
npm run huashu -- doctor    # Kiểm tra môi trường huashu-motion
npm run impeccable:detect   # Chạy kiểm tra thẩm mỹ bằng Impeccable CLI
npm run skills:list         # Liệt kê toàn bộ AI Agent Skills đã cài
```

## Cấu hình Blender MCP (nếu dùng Blender 3D)

1. Mở **Blender** → **Edit → Preferences → Add-ons → Install...**
2. Chọn file `tools/blender-mcp/addon.py` và bật addon **Interface: Blender MCP**.
3. Server `blender` (`uvx mcp-for-blender`) đã được khai báo sẵn trong `.mcp.json`.
