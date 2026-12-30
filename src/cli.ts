#!/usr/bin/env node
/**
 * src/cli.ts
 * Command-Line Interface for Instagram Reels Video Generation (Micro 6.3)
 *
 * Usage:
 *   npx tsx src/cli.ts --topic "<topic>" [options]
 *
 * Options:
 *   --topic, -t       Reel topic or concept (required)
 *   --script, -s      Custom script text (optional)
 *   --style           Path to custom Style DNA JSON (optional)
 *   --voice, -v       Voice model (default: uz-UZ-SardorNeural)
 *   --duration, -d    Target duration in seconds (optional)
 *   --pacing          Pacing preset ("fast" | "normal" | "slow")
 *   --no-cuda         Disable GPU CUDA and run in CPU fallback mode
 */

import * as path from "node:path";
import * as fs from "node:fs";
import { synthesizeSpeechEdgeTTS } from "./voice/edge-tts-fallback";
import { resolveAllSceneVisuals } from "./assets/fetcher";
import { renderVideo } from "./core/renderer";
import type { SceneItem, StyleDna } from "./dna/schema";
import defaultStyleDna from "./dna/style-dna.json";

interface CliOptions {
  topic: string;
  script?: string | undefined;
  stylePath?: string | undefined;
  voice: string;
  character?: string | undefined;
  duration?: number | undefined;
  pacing?: string | undefined;
  noCuda: boolean;
}

function parseArgs(): CliOptions {
  const args = process.argv.slice(2);
  const options: CliOptions = {
    topic: "",
    voice: "uz-UZ-SardorNeural",
    noCuda: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    if (arg === "--topic" || arg === "-t") {
      options.topic = args[++i] || "";
    } else if (arg === "--script" || arg === "-s") {
      options.script = args[++i];
    } else if (arg === "--style") {
      options.stylePath = args[++i];
    } else if (arg === "--voice" || arg === "-v") {
      options.voice = args[++i] || options.voice;
    } else if (arg === "--character" || arg === "-c") {
      options.character = args[++i];
    } else if (arg === "--duration" || arg === "-d") {
      const dur = Number(args[++i]);
      if (!isNaN(dur) && dur > 0) {
        options.duration = dur;
      }
    } else if (arg === "--pacing") {
      options.pacing = args[++i];
    } else if (arg === "--no-cuda") {
      options.noCuda = true;
    } else if (arg.startsWith("--topic=")) {
      options.topic = arg.split("=")[1] || "";
    } else if (arg.startsWith("--duration=")) {
      options.duration = Number(arg.split("=")[1]) || undefined;
    }
  }

  return options;
}

export async function runCli(): Promise<string> {
  const options = parseArgs();

  if (!options.topic) {
    console.error("[CLI Error] Missing required --topic argument.");
    console.log("Usage: npx tsx src/cli.ts --topic \"<topic>\" [--script \"...\"] [--voice \"...\"]");
    process.exit(1);
  }

  console.log(`[CLI] 🚀 Initiating Reel Generation Pipeline for topic: "${options.topic}"`);
  if (options.noCuda) {
    console.log(`[CLI] Running in Zero-CUDA fallback mode.`);
  }

  // Load Style DNA
  let activeStyleDna: StyleDna = defaultStyleDna as any;
  if (options.stylePath && fs.existsSync(options.stylePath)) {
    try {
      activeStyleDna = JSON.parse(fs.readFileSync(options.stylePath, "utf-8"));
      console.log(`[CLI] Loaded custom Style DNA from ${options.stylePath}`);
    } catch {
      console.warn(`[CLI] Warning: Failed to parse custom Style DNA, using default style.`);
    }
  }

  // Adjust pacing if requested
  if (options.pacing === "fast") {
    activeStyleDna.pacing.averageShotDurationSec = 1.0;
  }

  // Formulate script
  const scriptText = options.script
    ? options.script
    : `${options.topic}. Zamonaviy dunyodagi eng qiziqarli yangilik va kashfiyotlar haqida bilasizmi? Bu haqiqatan ajoyib!`;

  // Output directories
  const outDir = path.resolve(process.cwd(), "output");
  const cacheDir = path.resolve(process.cwd(), "cache");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  // Step 1: Synthesize voice audio and subtitles
  console.log(`[CLI] 🎙️ Step 1/4: Synthesizing voiceover and word-level subtitles...`);
  const audioOut = path.join(cacheDir, "voiceover.wav");
  const ttsResult = await synthesizeSpeechEdgeTTS(scriptText, audioOut, options.voice);
  console.log(`[CLI] Voiceover ready (${ttsResult.subtitles.length} words).`);

  // Step 2: Build storyboard scene items
  console.log(`[CLI] 🎬 Step 2/4: Generating storyboard and scene cuts...`);
  const words = scriptText.split(/\s+/).filter(Boolean);
  const lastSubMs =
    ttsResult.subtitles.length > 0
      ? ttsResult.subtitles[ttsResult.subtitles.length - 1]!.endMs
      : 0;
  const audioDurSec = ttsResult.speechEnvelope && ttsResult.speechEnvelope.length > 0
    ? ttsResult.speechEnvelope.length / 30
    : lastSubMs > 0
    ? lastSubMs / 1000 + 0.6
    : Math.max(6, Math.min(60, Math.ceil(words.length * 0.45)));

  const totalDurationSec = options.duration || Math.max(6, audioDurSec);

  const moshDir = path.resolve(process.cwd(), "public", "assets", "mosh_amaki");
  const useMoshAmaki =
    options.character === "mosh-amaki" ||
    (!options.character && fs.existsSync(path.join(moshDir, "scene1_closed.jpg")));

  const scenes: SceneItem[] = [];
  if (useMoshAmaki && fs.existsSync(path.join(moshDir, "scene1_closed.jpg"))) {
    const shotDur = 4.2;
    const sceneCount = Math.max(2, Math.ceil(totalDurationSec / shotDur));
    const evenShotDur = Number((totalDurationSec / sceneCount).toFixed(2));
    for (let i = 1; i <= sceneCount; i++) {
      const variant = i % 2 === 1 ? "scene1" : "scene2";
      scenes.push({
        id: i,
        type: i === 1 ? "hook" : i === sceneCount ? "cta" : "fact",
        text: `${options.topic} - Qism ${i}`,
        visualType: "talking-character",
        filePath: `assets/mosh_amaki/${variant}_closed.jpg`,
        mouthOpenFilePath: `assets/mosh_amaki/${variant}_open.jpg`,
        durationSec: evenShotDur,
        sfx: i === 1 ? "riser" : "whoosh",
      });
    }
    console.log(`[CLI] 🐱 Using talking Mosh Amaki character (${scenes.length} scenes, ${evenShotDur}s each).`);
  } else {
    const shotDur = activeStyleDna.pacing.averageShotDurationSec || 2.5;
    const sceneCount = Math.max(2, Math.round(totalDurationSec / shotDur));
    for (let i = 1; i <= sceneCount; i++) {
      scenes.push({
        id: i,
        type: i === 1 ? "hook" : i === sceneCount ? "cta" : "fact",
        text: `${options.topic} - Qism ${i}`,
        visualType: i % 2 === 0 ? "ai-image" : "stock-video",
        durationSec: shotDur,
        searchKeywords: [options.topic, "nature", "technology"],
        sfx: i === 1 ? "riser" : "whoosh",
      });
    }

    // Step 3: Cascade visual asset fetching and bind filePaths back to scenes
    console.log(`[CLI] 🖼️ Step 3/4: Resolving visual assets (3-tier cascade)...`);
    const resolvedVisuals = await resolveAllSceneVisuals(scenes);
    for (let i = 0; i < scenes.length; i++) {
      const resolved = resolvedVisuals[i];
      if (resolved && resolved.filePath) {
        scenes[i]!.filePath = resolved.filePath;
        scenes[i]!.visualType = resolved.type === "video" ? "stock-video" : "ai-image";
      } else if (resolved) {
        scenes[i]!.visualType = "kinetic-svg";
      }
    }
    console.log(`[CLI] All ${scenes.length} visual scenes resolved.`);
  }

  // Step 4: Render MP4 Video via Headless Chromium
  console.log(`[CLI] 🎞️ Step 4/4: Headless rendering Remotion composition...`);
  const targetMp4 = path.join(outDir, "latest.mp4");

  // Determine BGM track
  const bgmTrack = "assets/bgm/lofi-chill.mp3";

  await renderVideo({
    outputPath: targetMp4,
    inputProps: {
      subtitles: ttsResult.subtitles,
      scenes,
      styleDna: activeStyleDna,
      audioSrc: ttsResult.audioPath,
      bgmSrc: bgmTrack,
      speechEnvelope: ttsResult.speechEnvelope,
      fps: 30,
    },
    concurrency: 1,
    onProgress: (p) => {
      if (p % 25 === 0) {
        console.log(`[CLI] Rendering progress: ${p}%`);
      }
    },
  });

  console.log(`[CLI] ✅ Video generation successfully completed!`);
  console.log(`[CLI] Output MP4: ${targetMp4}`);

  return targetMp4;
}

// Execute when invoked directly
if (require.main === module) {
  runCli()
    .then((outPath) => {
      console.log(`[CLI Finished] Created output: ${outPath}`);
      process.exit(0);
    })
    .catch((err) => {
      console.error("[CLI Fatal Error]:", err);
      process.exit(1);
    });
}
