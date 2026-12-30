# Using Remotion Videos (`remotion-videos`) with AI Coding Agents

`remotion-videos` ships with native **Model Context Protocol (MCP v2)** over `stdio`, universal `AGENTS.md` instructions, slash commands, and `.agents/skills/` so every modern agent produces high-craft motion graphics rather than generic slides.

First make sure the TypeScript MCP server is compiled:
```bash
npm run mcp:build
```

## 1. Antigravity
- Automatically discovers `.agents/skills/` and `.gemini/rules/project_rules.md` when you open the workspace.
- To attach the MCP server globally, merge [`docs/agents/antigravity-mcp.json`](agents/antigravity-mcp.json) into `~/.gemini/antigravity/mcp_config.json`.

## 2. Claude Code
- Project-level `.mcp.json` is pre-configured at the repository root — Claude Code prompts to enable `remotion-videos` automatically.
- Ready-to-use slash commands live in `.claude/commands/`:
  - `/new-reel <topic>` — script + `episode.json` + still QA + final render
  - `/master-voice <input>` — denoise, jump-cut & `-14 LUFS` mastering
  - `/render-stills <slug>` — `--stills-only` visual inspection
  - `/audit-reel <slug>` — 9-point critical pre-publish check

## 3. OpenAI Codex CLI
- Automatically reads root [`AGENTS.md`](../AGENTS.md) and `.agents/skills/`.
- Add [`docs/agents/codex-config.toml`](agents/codex-config.toml) to `~/.codex/config.toml` (updating `cwd` to your local folder).

## 4. OpenCode
- Root [`opencode.json`](../opencode.json) registers the local `remotion-videos` MCP server out of the box, and OpenCode reads `AGENTS.md` + `.agents/skills/` natively.
