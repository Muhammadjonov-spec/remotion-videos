## Summary
- What does this PR change and which issue does it close? (`Closes #`)

## Checklist
- [ ] `npm run build` (`tsc`) passes with zero errors
- [ ] Cross-platform paths verified (no hardcoded Windows/macOS drive paths)
- [ ] Remotion renders use `--concurrency <= 2` and non-linear easing (`spring` / `Easing`)
- [ ] Visual `--stills-only` frames inspected if templates changed
- [ ] No personal media (`inputs/`, `output/`, `cache/`, `.env`) included
