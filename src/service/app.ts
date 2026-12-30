/**
 * src/service/app.ts
 * Express.js REST API Service for Instagram Reels Generator (Micro 6.2)
 *
 * Exposes:
 * - POST /api/generate: Initiate asynchronous video rendering pipeline
 * - GET /api/status/:id: Poll generation status and obtain output MP4 file path
 * - Strict concurrency queueing (<= 2 parallel renders)
 */

import express, { Request, Response } from "express";
import cors from "cors";
import * as path from "node:path";
import * as fs from "node:fs";
import { synthesizeSpeechEdgeTTS } from "../voice/edge-tts-fallback";
import { resolveAllSceneVisuals } from "../assets/fetcher";
import { renderVideo } from "../core/renderer";
import type { SceneItem } from "../dna/schema";
import defaultStyleDna from "../dna/style-dna.json";

export interface ApiJob {
  id: string;
  topic: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  outputPath?: string;
  error?: string;
  createdAt: string;
}

export const app = express();
app.use(cors());
app.use(express.json());

const apiJobs = new Map<string, ApiJob>();
let activeRenders = 0;
const renderQueue: Array<() => Promise<void>> = [];

async function processQueue() {
  if (activeRenders >= 2 || renderQueue.length === 0) {
    return;
  }
  const nextTask = renderQueue.shift();
  if (nextTask) {
    activeRenders++;
    try {
      await nextTask();
    } finally {
      activeRenders--;
      processQueue();
    }
  }
}

/**
 * POST /api/generate
 * Initiates reel video generation job
 */
app.post("/api/generate", async (req: Request, res: Response): Promise<void> => {
  const { topic, script, voice = "uz-UZ-SardorNeural", bgmGenre } = req.body || {};

  if (!topic || typeof topic !== "string" || topic.trim().length === 0) {
    res.status(400).json({ error: "Missing or invalid 'topic' parameter in request body" });
    return;
  }

  const cleanTopic = topic.trim();
  const cleanScript = script && typeof script === "string"
    ? script.trim()
    : `${cleanTopic}. Zamonaviy texnologiyalar olamidagi eng muhim faktlar va tahlillar!`;

  const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const job: ApiJob = {
    id: jobId,
    topic: cleanTopic,
    status: "processing",
    progress: 5,
    createdAt: new Date().toISOString(),
  };

  apiJobs.set(jobId, job);

  // Queue background pipeline execution
  renderQueue.push(async () => {
    try {
      job.status = "processing";
      job.progress = 20;

      const outDir = path.resolve(process.cwd(), "output");
      if (!fs.existsSync(outDir)) {
        fs.mkdirSync(outDir, { recursive: true });
      }

      const audioOut = path.resolve(process.cwd(), "cache", "voiceover.wav");
      const ttsResult = await synthesizeSpeechEdgeTTS(cleanScript, audioOut, voice);
      job.progress = 40;

      // Build scene storyboard
      const words = cleanScript.split(/\s+/).filter(Boolean);
      const sceneCount = Math.max(2, Math.min(6, Math.ceil(words.length / 5)));
      const scenes: SceneItem[] = [];

      for (let i = 1; i <= sceneCount; i++) {
        scenes.push({
          id: i,
          type: i === 1 ? "hook" : i === sceneCount ? "cta" : "body",
          text: `${cleanTopic} qism ${i}`,
          visualType: i % 2 === 0 ? "ai-image" : "stock-video",
          durationSec: Math.max(2, Math.round(ttsResult.subtitles.length / sceneCount) * 0.4),
          searchKeywords: [cleanTopic, "technology", "abstract"],
        });
      }

      await resolveAllSceneVisuals(scenes);
      job.progress = 60;

      const outputPath = path.join(outDir, `${jobId}.mp4`);
      await renderVideo({
        outputPath,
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

      const latestMp4 = path.join(outDir, "latest.mp4");
      try {
        fs.copyFileSync(outputPath, latestMp4);
      } catch {
        // ignore
      }

      job.status = "completed";
      job.progress = 100;
      job.outputPath = outputPath;
    } catch (err: unknown) {
      job.status = "failed";
      job.error = err instanceof Error ? err.message : String(err);
    }
  });

  processQueue();

  res.status(202).json({
    id: jobId,
    status: job.status,
    message: `Generation job accepted for topic: '${cleanTopic}'`,
  });
});

/**
 * GET /api/status/:id
 * Retrieve job status and output path
 */
app.get("/api/status/:id", (req: Request, res: Response): void => {
  const { id } = req.params;
  const job = apiJobs.get(id);

  if (!job) {
    res.status(404).json({ error: `Job with ID '${id}' not found` });
    return;
  }

  res.status(200).json(job);
});

// Start listening if executed directly
const PORT = Number(process.env.PORT) || 3000;
if (require.main === module || process.env.RUN_HTTP_SERVER === "true") {
  app.listen(PORT, () => {
    console.log(`[REST API] Express service running on http://localhost:${PORT}`);
  });
}
