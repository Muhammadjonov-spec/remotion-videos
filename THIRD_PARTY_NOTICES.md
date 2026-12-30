# Third-Party Licenses & Notices

This repository's original source code, Remotion motion templates, Python mastering scripts, and MCP integration layer are licensed under the **MIT License** (`LICENSE`).

Certain external packages and agent skills referenced or installed via package managers are governed by their own licenses:

## 1. Remotion Engine (`remotion`, `@remotion/*`)
- **License:** [Remotion License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) *(Source-Available, NOT MIT)*
- **Summary:** Free to use (including for commercial videos) by individuals, non-profit organizations, and for-profit entities with up to 3 employees. For-profit organizations with 4 or more employees must purchase a Remotion Company License at https://www.remotion.dev/docs/license/pricing.
- **Note:** Remotion packages are NOT vendored in this repository; they are installed by the user via `npm install` from `package.json`.

## 2. Node.js Dependencies
- `@modelcontextprotocol/sdk`, `zod`, `react`, `react-dom`, `express`, `cors`, `dotenv`, `axios` — **MIT License**

## 3. Python Audio Mastering Dependencies (`requirements.txt`)
- `torch`, `torchaudio` — **BSD-3-Clause License**
- `numpy` — **BSD-3-Clause / MIT / 0BSD License**
- `edge-tts` — **LGPL-3.0 License** *(invoked optionally as an external TTS tool; not vendored or modified)*

## 4. Bundled Media, Fonts & Sound Effects
- Minimal SFX (`tick.wav`, `dot-pop.wav`, `paper-whoosh.wav`, `turn-chime.wav`) and background music synth beds are **100% procedurally generated** locally (`scripts/generate_minimal_sfx.js` and `scripts/master_reels_voice.py`) with zero third-party copyrighted audio samples.
- Bundled Google Fonts (`public/assets/fonts/Inter-Bold.ttf`, `Montserrat-Black.ttf`) are licensed under the **SIL Open Font License 1.1 (OFL-1.1)**.

## 5. Agent Skills (`.agents/skills/`)
- Original project workflow skills (`reel-maker`, `design-mixer`, `viral-consultant`, `real-sound`, `meme-story`) are adapted for open-source MIT usage within this project.
- External Remotion / Motion skill packs (such as `remotion-best-practices` which includes `remotion-license`, and community motion skills) remain subject to their respective upstream terms.
