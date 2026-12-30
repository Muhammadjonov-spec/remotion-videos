# AGENTS.md — Universal AI Agent Instructions (`remotion-videos`)

This repository is designed for AI coding agents (**Antigravity**, **Claude Code**, **OpenAI Codex**, **OpenCode**, **Cursor**) to produce crisp, non-generic `1080×1920` (30fps) short videos with Remotion + broadcast audio mastering.

## Architecture (3 Clean Layers)
1. **Engine (`src/pipeline/reels/`, `scripts/`)**: Generic JSON-driven Remotion compositions (`StyledReelsWorkflow`) and Python audio mastering (`scripts/master_reels_voice.py`). Never create one-off `.tsx` files or `build_props.py` scripts per episode unless explicitly building a custom simulation.
2. **Episode Manifest (`episodes/<slug>/episode.json`)**: Single declarative blueprint per video (`styleId`, `topicTitle`, `accountHandle`, `phrases`, `scenes` using `hybrid-hero`, `hybrid-diagram`, `generic-*`, `s16_comment_cta`).
3. **Git-Ignored Working Media (`inputs/`, `public/jobs/<slug>/`, `cache/jobs/<slug>/`, `output/`)**: Keep raw audio, mastered WAVs, generated hero images, and temporary still PNGs isolated per slug.

## Mandatory Quality & Safety Rules
- **Frame-0 Visibility:** Never start `frame = 0` with a blank screen or `opacity: 0` fade-in. `topicTitle` + hero visual must be immediately readable at frame 0.
- **2–8s Retention Rule:** Do not stretch slow intros between 0:02–0:08; reveal the core mechanism or twist immediately.
- **Hybrid Visual Principle:** Generate at most `1–3` cohesive 9:16 Hero/diagram images matching the active `styleId` palette (`#F6F2EA` light vs `#0B1120` dark). Animate middle mechanisms (`7–24s`) and CTA (`24–33s`) natively in Remotion.
- **Remotion Code Standards:**
  - Always use `useCurrentFrame()`, clamped `interpolate(..., { easing })`, or `spring()`. Never use `linear` easing, `Date.now()`, `setTimeout`, or CSS transitions.
  - Keep `--concurrency=2` (or lower) to prevent headless Chrome/GPU OOM.
  - Respect Instagram Reels UI safe zones (`bottom >= 300px`, `right >= 140px`, `top >= 110px`).
- **Audio Standard:** `-14.0 LUFS`, true peak `<= -1.0 dBTP` via `scripts/master_reels_voice.py` (uses Remotion compositor or system `ffmpeg`; never assume `ebur128` filter exists in bundled builds).
- **Mandatory Visual QA:** Always run `--stills-only` (`render_verification_stills`) and inspect `cache/jobs/<slug>/still_*.png` before running final H.264 MP4 encoding.
- **Read Skills Before Executing:** Check `.agents/skills/*/SKILL.md` (`reel-maker`, `design-mixer`, `viral-consultant`, `real-sound`, `remotion-motion-graphics`, `explainer-video`, `animated-infographic`) and `.gemini/rules/project_rules.md`.
