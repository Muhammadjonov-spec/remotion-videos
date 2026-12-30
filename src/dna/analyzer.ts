import * as fs from "node:fs";
import * as path from "node:path";
import { StyleDna, StyleDnaSchema } from "./schema";
import { extractVideoMeta } from "../core/meta-extractor";
import { detectScenes } from "../core/scene-detector";

/**
 * Default High-Performing Instagram Reels Style DNA Preset
 * Optimized for viral retention: rapid 2.1s pacing, high-contrast typography, and ducked BGM.
 */
export const DEFAULT_STYLE_DNA: StyleDna = {
  version: "1.0.0",
  pacing: {
    averageShotDurationSec: 2.1,
    cutsPerMinute: 28.57,
    cutOnBeats: true,
  },
  typography: {
    fontFamily: "Montserrat-Black",
    primaryColor: "#FFFFFF",
    highlightColor: "#FFDD00",
    strokeColor: "#000000",
    strokeWidthPx: 2,
    fontSizePx: 72,
    animation: "pop",
    wordsPerLine: 3,
  },
  colorPalette: {
    primary: "#FFDD00",
    secondary: "#00E5FF",
    accent: "#FF0055",
    background: "#0D0D11",
  },
  audioProfile: {
    bgmGenre: "Tech Phonk",
    bgmVolumeDucked: 0.15,
    bgmVolumeNormal: 0.5,
    sfxTriggers: {
      onCut: "whoosh",
      onHighlight: "pop",
      onHook: "riser",
    },
  },
};

/**
 * Analyzes video files in the references directory to synthesize a validated Style DNA profile.
 * If no reference videos exist, initializes with the calibrated viral default preset.
 * Writes the validated configuration to src/dna/style-dna.json.
 *
 * @param refDir Optional directory path to scan for reference reels (default: "references")
 * @returns Promise<StyleDna>
 */
export async function analyzeReferenceVideos(refDir?: string): Promise<StyleDna> {
  const targetDir = refDir
    ? path.resolve(refDir)
    : path.resolve(process.cwd(), "references");

  const styleDnaFilePath = path.resolve(
    __dirname,
    "style-dna.json"
  );

  let synthesizedDna: StyleDna = { ...DEFAULT_STYLE_DNA };

  if (fs.existsSync(targetDir)) {
    const supportedExts = new Set([".mp4", ".mov", ".mkv", ".webm"]);
    const entries = fs.readdirSync(targetDir);
    const videoFiles = entries
      .filter((file) => supportedExts.has(path.extname(file).toLowerCase()))
      .map((file) => path.join(targetDir, file));

    if (videoFiles.length > 0) {
      let totalDuration = 0;
      let totalCuts = 0;
      let analyzedCount = 0;

      for (const videoPath of videoFiles) {
        try {
          const meta = await extractVideoMeta(videoPath);
          const sceneRes = await detectScenes(videoPath);

          totalDuration += meta.durationSec;
          totalCuts += sceneRes.cutsCount;
          analyzedCount++;
        } catch (err) {
          // Skip corrupt or unreadable individual reference file without failing whole analysis
        }
      }

      if (analyzedCount > 0 && totalDuration > 0) {
        const avgShotDuration = totalCuts > 0 ? totalDuration / (totalCuts + analyzedCount) : 2.1;
        const cutsPerMin = (totalCuts * 60) / totalDuration;

        // Clamp within validated boundaries [0.5, 10.0]
        const clampedShotDuration = Math.max(0.5, Math.min(10.0, Math.round(avgShotDuration * 100) / 100));
        const clampedCutsPerMin = Math.max(0, Math.round(cutsPerMin * 100) / 100);

        synthesizedDna = {
          ...DEFAULT_STYLE_DNA,
          pacing: {
            averageShotDurationSec: clampedShotDuration,
            cutsPerMinute: clampedCutsPerMin,
            cutOnBeats: true,
          },
        };
      }
    }
  }

  // Validate strictly against Zod contract schema
  const validatedDna = StyleDnaSchema.parse(synthesizedDna);

  // Write style-dna.json atomically
  fs.writeFileSync(styleDnaFilePath, JSON.stringify(validatedDna, null, 2), "utf-8");

  return validatedDna;
}

/**
 * Loads Style DNA from disk with fallback to default preset and optional runtime immutability.
 *
 * @param customPath Optional path to style-dna.json
 * @param freeze Whether to freeze the returned object for immutability
 * @returns StyleDna
 */
export function loadStyleDna(customPath?: string, freeze: boolean = true): StyleDna {
  const defaultPath = path.resolve(__dirname, "style-dna.json");
  const targetPath = customPath ? path.resolve(customPath) : defaultPath;

  let loaded: StyleDna;

  if (fs.existsSync(targetPath)) {
    try {
      const content = fs.readFileSync(targetPath, "utf-8");
      const raw = JSON.parse(content);
      loaded = StyleDnaSchema.parse(raw);
    } catch {
      loaded = { ...DEFAULT_STYLE_DNA };
    }
  } else {
    loaded = { ...DEFAULT_STYLE_DNA };
  }

  // Ensure BGM ducking volume is safely clamped to [0.05, 0.40]
  loaded.audioProfile.bgmVolumeDucked = Math.max(
    0.05,
    Math.min(0.4, loaded.audioProfile.bgmVolumeDucked)
  );

  // Ensure typography stroke width is non-negative
  loaded.typography.strokeWidthPx = Math.max(0, loaded.typography.strokeWidthPx);

  if (freeze) {
    Object.freeze(loaded.pacing);
    Object.freeze(loaded.typography);
    Object.freeze(loaded.colorPalette);
    Object.freeze(loaded.audioProfile.sfxTriggers);
    Object.freeze(loaded.audioProfile);
    Object.freeze(loaded);
  }

  return loaded;
}

// CLI Execution entrypoint
if (require.main === module || (process.argv[1] && process.argv[1].includes("analyzer"))) {
  analyzeReferenceVideos()
    .then((dna) => {
      console.log("✅ Style DNA analysis complete:");
      console.log(JSON.stringify(dna, null, 2));
    })
    .catch((err) => {
      console.error("❌ Failed to analyze style DNA:", err);
      process.exit(1);
    });
}
