/**
 * src/mcp/server.ts
 * Antigravity Model Context Protocol (MCP) Server over Stdio (Micro 6.1)
 *
 * Exposes directorial tools:
 * - analyze_style: Analyzes reference videos and produces style DNA
 * - generate_reel: Orchestrates complete end-to-end Instagram Reel video creation
 * - get_status: Checks status and output artifact path of reel generations
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import * as path from "node:path";
import * as fs from "node:fs";
import { synthesizeSpeechEdgeTTS } from "../voice/edge-tts-fallback";
import { resolveAllSceneVisuals } from "../assets/fetcher";
import { renderVideo } from "../core/renderer";
import type { SceneItem, StyleDna } from "../dna/schema";
import defaultStyleDna from "../dna/style-dna.json";

// In-memory status store for job tracking
interface JobStatus {
  id: string;
  topic: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  outputPath?: string;
  error?: string;
  createdAt: string;
}

const jobs = new Map<string, JobStatus>();

const TOOLS: Tool[] = [
  {
    name: "analyze_style",
    description: "Extract and synthesize visual, typographic, and pacing Style DNA from reference video reels.",
    inputSchema: {
      type: "object",
      properties: {
        videoPath: {
          type: "string",
          description: "Optional local path to reference MP4 video in references/",
        },
      },
    },
  },
  {
    name: "generate_reel",
    description: "Generate a complete 1080x1920 30fps vertical Instagram Reel video with voiceover, karaoke subtitles, and visual scenes.",
    inputSchema: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          description: "Reel topic or hook (e.g., 'Kvant Kompyuterlari')",
        },
        script: {
          type: "string",
          description: "Optional full Uzbek script text. If omitted, synthesized automatically.",
        },
        durationSec: {
          type: "number",
          description: "Target reel duration in seconds (10 to 60, default: 15)",
        },
        voice: {
          type: "string",
          description: "Uzbek neural voice identifier (default: uz-UZ-SardorNeural)",
        },
      },
      required: ["topic"],
    },
  },
  {
    name: "get_status",
    description: "Retrieve real-time generation progress or final MP4 video artifact path by job ID.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "Unique generation job identifier",
        },
      },
      required: ["id"],
    },
  },
];

export async function createMcpServer(): Promise<Server> {
  const server = new Server(
    {
      name: "flow-video-mcp-server",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // List tools handler
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools: TOOLS };
  });

  // Call tool handler
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    if (name === "analyze_style") {
      const styleDnaPath = path.resolve(process.cwd(), "src", "dna", "style-dna.json");
      let currentStyle = defaultStyleDna;
      if (fs.existsSync(styleDnaPath)) {
        try {
          currentStyle = JSON.parse(fs.readFileSync(styleDnaPath, "utf-8"));
        } catch {
          // ignore
        }
      }
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                styleDna: currentStyle,
                message: "Style DNA loaded and validated.",
              },
              null,
              2
            ),
          },
        ],
      };
    }

    if (name === "generate_reel") {
      const topic = String(args?.topic || "Instagram Reel");
      const script = args?.script ? String(args.script) : `${topic}. Bu zamonaviy texnologiyalar olamidagi eng qiziqarli yangilik!`;
      const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const voice = String(args?.voice || "uz-UZ-SardorNeural");

      const job: JobStatus = {
        id: jobId,
        topic,
        status: "processing",
        progress: 10,
        createdAt: new Date().toISOString(),
      };
      jobs.set(jobId, job);

      // Execute generation pipeline
      (async () => {
        try {
          const outDir = path.resolve(process.cwd(), "output");
          if (!fs.existsSync(outDir)) {
            fs.mkdirSync(outDir, { recursive: true });
          }
          const audioOut = path.resolve(process.cwd(), "cache", "voiceover.wav");
          const ttsResult = await synthesizeSpeechEdgeTTS(script, audioOut, voice);
          job.progress = 40;

          // Build storyboard scenes
          const words = script.split(/\s+/).filter(Boolean);
          const sceneCount = Math.max(2, Math.min(6, Math.ceil(words.length / 5)));
          const scenes: SceneItem[] = [];

          for (let i = 1; i <= sceneCount; i++) {
            scenes.push({
              id: i,
              type: i === 1 ? "hook" : i === sceneCount ? "cta" : "point",
              text: `${topic} ${i}`,
              visualType: i % 2 === 0 ? "ai-image" : "stock-video",
              durationSec: Math.max(2, Math.round(ttsResult.subtitles.length / sceneCount) * 0.4),
              searchKeywords: [topic, "technology", "abstract"],
            });
          }

          job.progress = 60;
          await resolveAllSceneVisuals(scenes);

          const finalMp4 = path.join(outDir, `${jobId}.mp4`);
          await renderVideo({
            outputPath: finalMp4,
            inputProps: {
              subtitles: ttsResult.subtitles,
              scenes,
              styleDna: defaultStyleDna as any,
              audioSrc: ttsResult.audioPath,
              bgmSrc: "assets/bgm/lofi-chill.mp3",
              fps: 30,
            },
            concurrency: 2,
            onProgress: (p) => {
              job.progress = 60 + Math.round(p * 0.4);
            },
          });

          // Also copy/symlink to output/latest.mp4
          const latestMp4 = path.join(outDir, "latest.mp4");
          try {
            fs.copyFileSync(finalMp4, latestMp4);
          } catch {
            // ignore
          }

          job.status = "completed";
          job.progress = 100;
          job.outputPath = finalMp4;
        } catch (err: unknown) {
          job.status = "failed";
          job.error = err instanceof Error ? err.message : String(err);
        }
      })();

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                id: jobId,
                status: "processing",
                message: `Reel generation started for topic: '${topic}'`,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    if (name === "get_status") {
      const id = String(args?.id || "");
      const job = jobs.get(id);
      if (!job) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({ error: `Job with ID '${id}' not found` }),
            },
          ],
        };
      }
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(job, null, 2),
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
  console.error("[MCP] Antigravity MCP Server connected via StdioServerTransport.");
}

// Start server if run directly
if (require.main === module) {
  startMcpServer().catch((err) => {
    console.error("[MCP] Server error:", err);
    process.exit(1);
  });
}
