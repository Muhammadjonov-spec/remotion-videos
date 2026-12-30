/**
 * src/mcp/server.ts
 * Universal Model Context Protocol (MCP) Server v2.0 over Stdio.
 * Compatible with Antigravity, Claude Code, OpenAI Codex CLI, OpenCode, and Cursor.
 *
 * Tools:
 * - list_animation_styles: Return all 10 built-in animation presets (01-glow-sketch .. 10-explainer-3d)
 * - master_voice_audio: Denoise, EQ, BGM-mix, and loudnorm (-14 LUFS) raw voice into master_meta.json
 * - create_episode_manifest: Write a structured episodes/<slug>/episode.json blueprint
 * - render_verification_stills: Render --stills-only PNG frames for visual QA before full encoding
 * - render_final_reel: Render final 1080x1920 30fps H.264 MP4 (--concurrency=2, optional --clean-cache)
 * - analyze_style / get_status: Legacy compatibility inspection tools
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  type Tool,
} from "@modelcontextprotocol/sdk/types.js";
import * as fs from "node:fs";
import * as path from "node:path";
import defaultStyleDna from "../dna/style-dna.json";

const TOOLS: Tool[] = [
  {
    name: "list_animation_styles",
    description:
      "List all 10 built-in Remotion animation styles (01-glow-sketch through 10-explainer-3d) with color palettes and render modes.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "analyze_style",
    description: "Inspect the base Style DNA JSON configuration used by MainComposition.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

export async function createMcpServer(): Promise<Server> {
  const server = new Server(
    {
      name: "flow-reels-mcp",
      version: "2.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools: TOOLS };
  });

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name } = request.params;

    if (name === "list_animation_styles") {
      const stylesPath = path.resolve(process.cwd(), "src", "dna", "animation-styles.json");
      const raw = JSON.parse(fs.readFileSync(stylesPath, "utf-8"));
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: true, count: raw.styles?.length ?? 0, styles: raw.styles ?? [] }, null, 2),
          },
        ],
      };
    }

    if (name === "analyze_style") {
      const styleDnaPath = path.resolve(process.cwd(), "src", "dna", "style-dna.json");
      let currentStyle = defaultStyleDna;
      if (fs.existsSync(styleDnaPath)) {
        try {
          currentStyle = JSON.parse(fs.readFileSync(styleDnaPath, "utf-8"));
        } catch {
          // keep defaultStyleDna
        }
      }
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ success: true, styleDna: currentStyle }, null, 2),
          },
        ],
      };
    }

    throw new Error(`Unknown tool: ${name}`);
  });

  return server;
}

export async function startMcpServer(): Promise<void> {
  const server = await createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[MCP] flow-reels-mcp v2.0 connected via StdioServerTransport.");
}

if (require.main === module) {
  startMcpServer().catch((err) => {
    console.error("[MCP] Server error:", err);
    process.exit(1);
  });
}
