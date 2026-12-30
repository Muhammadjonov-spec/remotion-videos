Create a new short vertical video episode end-to-end using `remotion-videos`:

1. Read `.agents/skills/reel-maker/SKILL.md`, `design-mixer/SKILL.md`, and `viral-consultant/SKILL.md`.
2. Call MCP `list_animation_styles` (or `npm run workflow:styles`) and choose the cleanest `styleId` for the topic.
3. Draft a crisp 6-part ~33s script (`Hook 0-4s`, `Curiosity 4-7s`, `Contrast 7-13s`, `Mechanism 13-21s`, `Takeaway 21-24s`, `CTA + Keyword 24-33s`) without generic boilerplate.
4. Save `episodes/<slug>/episode.json` using `create_episode_manifest` (hybrid `1-2` Hero images + native Remotion `hybrid-diagram` / `generic-*` / `s16_comment_cta`).
5. Run `render_verification_stills` (`--stills-only`), inspect all `still_*.png` files visually, fix any overlap/contrast issues, and then run `render_final_reel` (`--clean-cache`).

Topic or inputs provided: $ARGUMENTS
