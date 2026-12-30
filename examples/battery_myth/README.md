# Example Episode: `battery_myth`

A self-contained demo manifest showing how `remotion-videos` renders a complete 6-part vertical explainer (`1080×1920`, `30fps`) with synchronized captions, a live animated SVG mechanism (`hybrid-diagram`), and keyword CTA (`s16_comment_cta`).

## Run Stills Check
```bash
npm run workflow:reels -- --episode examples/battery_myth/episode.json --tts-voice en-US-AndrewNeural --stills-only
```

## Render in Any Style (`01`..`10`)
```bash
npm run workflow:reels -- --episode examples/battery_myth/episode.json --style 01-glow-sketch --tts-voice en-US-AndrewNeural --clean-cache
```
