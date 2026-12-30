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
import { execFile } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { promisify } from "node:util";
import defaultStyleDna from "../dna/style-dna.json";

const execFileAsync = promisify(execFile);

function resolvePythonBin(): string {
  const envPy = process.env.FLOW_REELS_PYTHON;
  if (envPy && fs.existsSync(envPy)) return envPy;

  const cwd = process.cwd();
  const candidates =
    process.platform === "win32"
      ? [
          path.join(cwd, "venv", "Scripts", "python.exe"),
          path.join(cwd, ".venv", "Scripts", "python.exe"),
          "python",
        ]
      : [
          path.join(cwd, "venv", "bin", "python"),
          path.join(cwd, ".venv", "bin", "python"),
          "python3",
          "python",
        ];

  for (const cand of candidates) {
    if (cand.includes(path.sep)) {
      if (fs.existsSync(cand)) return cand;
    } else {
      return cand;
    }
  }
  return "python";
}

function sanitizeSlug(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]+/g, "_").replace(/^_+|_+$/g, "") || "demo_episode";
}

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
    name: "master_voice_audio",
    description:
      "Clean, EQ, BGM-mix, jump-cut silence trim, and normalize raw voice audio/video to -14 LUFS using scripts/master_reels_voice.py.",
    inputSchema: {
      type: "object",
      properties: {
        inputFile: {
          type: "string",
          description: "Path to raw audio or video file (e.g., inputs/ep01.ogg)",
        },
        jobSlug: {
          type: "string",
          description: "Episode/job slug (outputs to public/jobs/<jobSlug>/)",
        },
        keepRanges: {
          type: "string",
          description: "Optional comma-separated timestamp ranges to keep in seconds (e.g. '4.1-12.5,14.0-33.2')",
        },
      },
      required: ["inputFile", "jobSlug"],
    },
  },
  {
    name: "create_episode_manifest",
    description:
      "Create or update a structured episodes/<slug>/episode.json blueprint synced to 6-part narration phrases and hybrid SVG/hero scenes.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", description: "Episode slug (e.g., battery_myth)" },
        styleId: { type: "string", description: "Style preset id (e.g., 08-minimal-line, 01-glow-sketch)" },
        topicTitle: { type: "string", description: "Persistent header topic badge text" },
        accountHandle: { type: "string", description: "Creator handle (defaults to @muhammadjonov.tech)" },
        voiceFile: { type: "string", description: "Optional input voice file path" },
        keepRanges: { type: "string", description: "Optional keep-ranges string" },
        phrases: {
          type: "array",
          items: { type: "string" },
          description: "Ordered spoken phrases synced to VAD segments",
        },
        scenes: {
          type: "array",
          items: { type: "object" },
          description: "Scene descriptors (hybrid-hero, hybrid-diagram, generic-*, s16_comment_cta)",
        },
      },
      required: ["slug", "styleId", "topicTitle", "phrases", "scenes"],
    },
  },
  {
    name: "render_verification_stills",
    description:
      "Run --stills-only on an episode manifest to render cache/jobs/<slug>/still_*.png for visual verification before encoding MP4.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", description: "Episode slug inside episodes/<slug>/episode.json" },
        styleOverride: { type: "string", description: "Optional styleId override (01..10)" },
        ttsVoice: { type: "string", description: "Optional Edge-TTS fallback voice if no voice file exists" },
      },
      required: ["slug"],
    },
  },
  {
    name: "render_final_reel",
    description:
      "Render final 1080x1920 30fps H.264 MP4 for an episode manifest (--concurrency=2) and optionally remove temporary stills cache.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", description: "Episode slug inside episodes/<slug>/episode.json" },
        styleOverride: { type: "string", description: "Optional styleId override (01..10)" },
        cleanCache: { type: "boolean", description: "Remove temporary still_*.png / tts_raw.wav after render (default: true)" },
      },
      required: ["slug"],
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
      name: "remotion-videos",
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

    if (name === "master_voice_audio") {
      const a = (request.params.arguments || {}) as Record<string, unknown>;
      const inputFile = String(a.inputFile || "");
      const jobSlug = sanitizeSlug(String(a.jobSlug || "voice_job"));
      const keepRanges = String(a.keepRanges || "");
      const outDir = path.resolve(process.cwd(), "public", "jobs", jobSlug);
      const scriptPath = path.resolve(process.cwd(), "scripts", "master_reels_voice.py");

      const pyArgs = [scriptPath, "--input", inputFile, "--out-dir", outDir];
      if (keepRanges) pyArgs.push("--keep-ranges", keepRanges);

      await execFileAsync(resolvePythonBin(), pyArgs, { cwd: process.cwd(), maxBuffer: 10 * 1024 * 1024 });
      const metaPath = path.join(outDir, "master_meta.json");
      const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, "utf-8")) : {};
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                jobSlug,
                audioPath: path.join(outDir, "voiceover_mix.wav"),
                totalSec: meta.totalSec,
                totalFrames: meta.totalFrames,
                segments: meta.segments ?? [],
              },
              null,
              2
            ),
          },
        ],
      };
    }

    if (name === "create_episode_manifest") {
      const a = (request.params.arguments || {}) as Record<string, unknown>;
      const slug = sanitizeSlug(String(a.slug || "demo_episode"));
      const epDir = path.resolve(process.cwd(), "episodes", slug);
      fs.mkdirSync(epDir, { recursive: true });
      const manifest = {
        job: slug,
        styleId: String(a.styleId || "08-minimal-line"),
        topicTitle: String(a.topicTitle || "HOW IT WORKS"),
        accountHandle: String(a.accountHandle || process.env.REELS_ACCOUNT_HANDLE || "@muhammadjonov.tech"),
        voiceFile: String(a.voiceFile || `inputs/${slug}.ogg`),
        keepRanges: String(a.keepRanges || ""),
        phrases: Array.isArray(a.phrases) ? a.phrases : [],
        scenes: Array.isArray(a.scenes) ? a.scenes : [],
      };
      const manifestPath = path.join(epDir, "episode.json");
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf-8");
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                slug,
                manifestPath,
                phraseCount: manifest.phrases.length,
                sceneCount: manifest.scenes.length,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    if (name === "render_verification_stills" || name === "render_final_reel") {
      const a = (request.params.arguments || {}) as Record<string, unknown>;
      const slug = sanitizeSlug(String(a.slug || "demo_episode"));
      const styleOverride = String(a.styleOverride || "");
      const ttsVoice = String(a.ttsVoice || "");
      const cleanCache = a.cleanCache !== false;
      const scriptPath = path.resolve(process.cwd(), "scripts", "run_reels_workflow.py");

      const pyArgs = [scriptPath, "--episode", slug];
      if (styleOverride) pyArgs.push("--style", styleOverride);
      if (ttsVoice) pyArgs.push("--tts-voice", ttsVoice);

      if (name === "render_verification_stills") {
        pyArgs.push("--stills-only");
      } else if (cleanCache) {
        pyArgs.push("--clean-cache");
      }

      await execFileAsync(resolvePythonBin(), pyArgs, { cwd: process.cwd(), maxBuffer: 20 * 1024 * 1024 });

      const cacheDir = path.resolve(process.cwd(), "cache", "jobs", slug);
      const stills = fs.existsSync(cacheDir)
        ? fs
            .readdirSync(cacheDir)
            .filter((f) => f.startsWith("still_") && f.endsWith(".png"))
            .map((f) => path.join(cacheDir, f))
        : [];
      const propsPath = path.join(cacheDir, "props.json");
      const props = fs.existsSync(propsPath) ? JSON.parse(fs.readFileSync(propsPath, "utf-8")) : {};
      const outMp4 =
        name === "render_final_reel"
          ? path.resolve(process.cwd(), "output", `${slug}_${props.styleId || styleOverride || "08-minimal-line"}.mp4`)
          : undefined;

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                slug,
                mode: name === "render_verification_stills" ? "stills-only" : "mp4",
                totalFrames: props.totalFrames,
                stills,
                outputMp4: outMp4 && fs.existsSync(outMp4) ? outMp4 : outMp4,
              },
              null,
              2
            ),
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
  console.error("[MCP] remotion-videos MCP v2.0 connected via StdioServerTransport.");
}

if (require.main === module) {
  startMcpServer().catch((err) => {
    console.error("[MCP] Server error:", err);
    process.exit(1);
  });
}
