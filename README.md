# Flow Reels MCP

**AI-Agent-Native Remotion Video Engine (`1080×1920`, 30fps) with Human-Voice Broadcast Mastering (`-14 LUFS`), 10 Curated Motion Styles, and Hybrid SVG Diagrams — Built for Antigravity, Claude Code, Codex, and OpenCode.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Remotion v4](https://img.shields.io/badge/Remotion-4.0-black)](https://www.remotion.dev)
[![Platforms](https://img.shields.io/badge/OS-Windows%20%7C%20macOS%20%7C%20Linux-success)](#quick-start)
[![MCP Compatible](https://img.shields.io/badge/MCP-Stdio%20v2.0-purple)](#ai-coding-agent-integrations)

---

## Live Output Preview

<p align="center">
  <img src="docs/images/demo-reel.gif" alt="Flow Reels MCP Live Demo" width="300" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="docs/images/hybrid-diagram.png" alt="Hybrid Diagram Example" width="300" />
</p>

> Rendered directly from `examples/battery_myth/episode.json` using Remotion (`StyledReelsWorkflow`) and local broadcast audio mastering (`master_reels_voice.py`).

### All 10 Built-In Visual Styles (`01-glow-sketch` .. `10-explainer-3d`)

<p align="center">
  <img src="docs/images/styles-grid.png" alt="10 Remotion Animation Styles" width="100%" />
</p>

---

## Why Flow Reels MCP?

Most open-source video scripts generate flat AI slides with robotic TTS. **Flow Reels MCP** focuses on craft, voice authenticity, and zero boilerplate:

1. **Human-Voice-First Audio Mastering (`scripts/master_reels_voice.py`):**
   - Spectral denoise, broadcast close-mic EQ, compression, jump-cut tight silence pacing, procedural 112 BPM ducked synth bed, and two-pass `loudnorm` (`-14.0 LUFS`, `<= -1.0 dBTP`).
   - Supports `--keep-ranges` to discard retakes automatically without losing take tone, plus optional Edge-TTS preview fallback.
2. **3-Layer Zero-Clutter Architecture:**
   - **Core Engine (`src/pipeline/reels/`):** JSON-driven `hybrid-hero`, `hybrid-diagram`, `generic-*`, and keyword CTA templates — no per-episode `.tsx` bloat.
   - **Episode Blueprint (`episodes/<slug>/episode.json`):** One declarative manifest per video with phrase-aligned scene timing (`phraseRange`).
   - **Clean Git Hygiene:** Raw audio (`inputs/`), working frames (`cache/`), and `.mp4` renders (`output/`) stay strictly isolated and `.gitignore`d.
3. **Director Skills & Visual Verification (`--stills-only`):**
   - Ships with 14 motion, audio, and viral-review skills (`.agents/skills/`), `.gemini/rules/project_rules.md`, and mandatory `--stills-only` inspection before H.264 rendering (`--concurrency=2`).

---

## Quick Start

### 1. Clone & One-Command Setup

**macOS / Linux:**
```bash
git clone https://github.com/YOUR_USERNAME/flow-reels-mcp.git
cd flow-reels-mcp
bash install.sh
```

**Windows (PowerShell):**
```powershell
git clone https://github.com/YOUR_USERNAME/flow-reels-mcp.git
cd flow-reels-mcp
powershell -ExecutionPolicy Bypass -File install.ps1
```

Or run the cross-platform Node installer on any OS:
```bash
npm run setup
```

### 2. Render Verification Stills & Final Video

```bash
# List all 10 style presets
npm run workflow:styles

# Step 1: Verify frames visually before full MP4 encode (--stills-only)
npm run workflow:reels -- --episode examples/battery_myth/episode.json --tts-voice en-US-AndrewNeural --stills-only

# Step 2: Render H.264 1080x1920 30fps MP4 and remove temporary PNG cache
npm run workflow:reels -- --episode examples/battery_myth/episode.json --clean-cache
```

### 3. Build & Verify MCP Server
```bash
npm run mcp:build
npm run test:mcp
```

---

## AI Coding Agent Integrations

All 4 major coding agents share the exact same `stdio` MCP server (`node dist/src/mcp/server.js`) plus native project instructions:

| Agent | MCP Config | Skills / Commands |
|---|---|---|
| **Antigravity** | [`docs/agents/antigravity-mcp.json`](docs/agents/antigravity-mcp.json) | `.agents/skills/*/SKILL.md` + `.gemini/rules/project_rules.md` |
| **Claude Code** | Root [`.mcp.json`](.mcp.json) | `.claude/commands/{new-reel,master-voice,render-stills,audit-reel}.md` |
| **OpenAI Codex CLI** | [`docs/agents/codex-config.toml`](docs/agents/codex-config.toml) | Root [`AGENTS.md`](AGENTS.md) + `.agents/skills/` |
| **OpenCode** | Root [`opencode.json`](opencode.json) | Root [`AGENTS.md`](AGENTS.md) + `.agents/skills/` |

See [`docs/AGENTS_GUIDE.md`](docs/AGENTS_GUIDE.md) for copy-paste setup snippets.

---

## Available MCP v2 Tools

- `list_animation_styles` — Return all 10 presets (`01`..`10`) and palettes
- `master_voice_audio` — Clean & loudnorm raw recordings (`-14 LUFS`)
- `create_episode_manifest` — Write validated `episodes/<slug>/episode.json`
- `render_verification_stills` — Generate `cache/jobs/<slug>/still_*.png`
- `render_final_reel` — Encode final `1080×1920` MP4 (`--concurrency=2`)

---

## Licensing & Third-Party Notices

This project's source code, Remotion templates, Python mastering scripts, and MCP server are licensed under the **MIT License** ([`LICENSE`](LICENSE)).

- **Remotion (`remotion`, `@remotion/*`):** Governed by the [Remotion License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) — free for individuals, non-profits, and companies with up to 3 employees; larger for-profit teams require a Remotion Company License.
- **Bundled Fonts & Audio:** Included Google Fonts (`Inter`, `Montserrat`) are under **SIL OFL-1.1**; SFX and synth beds are 100% procedurally generated. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for full details.
