Render and visually inspect `--stills-only` verification frames for an episode slug:

1. Run MCP `render_verification_stills` (or `npm run workflow:ep -- <slug> --stills-only`).
2. Inspect every generated `cache/jobs/<slug>/still_*.png` image:
   - Frame 0 is immediately readable (no blank screen / `0%` fade).
   - Top `topicTitle` + handle bar do not collide with scene headlines.
   - Bottom captions stay above Instagram UI safe zone (`300px`).
   - SVG diagram nodes & paths align cleanly.
3. Report specific fixes or confirm readiness for `render_final_reel`.

Target episode: $ARGUMENTS
