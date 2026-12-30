# Contributing to Remotion Videos (`remotion-videos`)

We welcome pull requests for new style presets, subtitle exporters (`.srt`/`.vtt`), Whisper word alignment, and cross-platform bug fixes!

## Development Workflow
1. Fork [`Muhammadjonov-spec/remotion-videos`](https://github.com/Muhammadjonov-spec/remotion-videos) and create a topic branch off `main` (e.g. `feat/srt-export`).
2. Keep commits small, focused, and atomic using Conventional Commits (`feat:`, `fix:`, `docs:`, `ci:`).
3. Ensure checks pass locally before opening a PR:
   ```bash
   npm run build
   npm run test:mcp
   npm run workflow:styles
   ```
4. For any Remotion template changes, include rendered verification still screenshots (`--stills-only`) in your PR description.

## Code Guidelines
- No hardcoded OS paths (`D:/`, `C:\Program Files`, `/Users/...`) — use `path.resolve` / `tempfile.gettempdir()`.
- Never use `linear` easing, `Date.now()`, or `setTimeout` inside Remotion components — use `useCurrentFrame()`, `spring()`, and clamped `interpolate()`.
- Keep `--concurrency <= 2` in automated render defaults.
- Never commit `.env`, `inputs/`, `cache/`, or generated `.mp4` files.
