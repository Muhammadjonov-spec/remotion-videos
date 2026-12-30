Master raw voice audio or video into broadcast-ready `-14 LUFS` audio with jump-cut pacing and ducked BGM:

1. Never overwrite or delete the user's original file inside `inputs/`.
2. If retakes/false starts exist, identify clean `--keep-ranges "start-end,..."` timestamps first.
3. Call MCP `master_voice_audio` (or `node scripts/run-py.mjs scripts/master_reels_voice.py --input ... --out-dir public/jobs/<slug>`).
4. Report exact `totalSec`, `totalFrames`, and detected VAD `segments` from `public/jobs/<slug>/master_meta.json`.

Input file / details: $ARGUMENTS
