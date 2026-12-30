import * as fs from "node:fs";
import * as path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { extractVideoMeta, findFfprobeBinary } from "./meta-extractor";

export interface SceneDetectionResult {
  videoPath: string;
  durationSec: number;
  cuts: number[];
  cutsCount: number;
  cutsPerMinute: number;
  averageShotDurationSec: number;
}

/**
 * Locate ffmpeg executable from PATH, environment, or bundled Remotion compositor.
 */
export function findFfmpegBinary(): string {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
  }

  const possiblePaths = [
    path.resolve(process.cwd(), "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe"),
    path.resolve(__dirname, "../../node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"),
    path.resolve(process.cwd(), "node_modules", "@remotion", "compositor-linux-x64-gnu", "ffmpeg"),
    path.resolve(process.cwd(), "node_modules", "@remotion", "compositor-darwin-x64", "ffmpeg"),
    path.resolve(process.cwd(), "node_modules", "@remotion", "compositor-darwin-arm64", "ffmpeg"),
  ];

  for (const candidate of possiblePaths) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return "ffmpeg";
}

/**
 * Attempts scene change detection using ffmpeg's scene filter.
 */
function tryFfmpegSceneDetection(
  ffmpegPath: string,
  videoPath: string,
  threshold: number
): number[] | null {
  try {
    const filterArg = `select='gt(scene,${threshold})',metadata=print`;
    const res = spawnSync(
      ffmpegPath,
      ["-i", videoPath, "-filter_complex", filterArg, "-f", "null", "-"],
      {
        encoding: "utf-8",
        timeout: 30000,
        windowsHide: true,
      }
    );

    const output = (res.stdout || "") + "\n" + (res.stderr || "");
    const cutTimes: number[] = [];
    const regex = /pts_time:([0-9.]+)/g;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(output)) !== null) {
      const time = parseFloat(match[1]);
      if (!isNaN(time) && time > 0) {
        cutTimes.push(Math.round(time * 100) / 100);
      }
    }

    if (cutTimes.length > 0 || res.status === 0) {
      return cutTimes;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Fallback scene detection using ffprobe keyframe analysis.
 */
function tryFfprobeKeyframeDetection(
  ffprobePath: string,
  videoPath: string
): number[] {
  try {
    const stdout = execFileSync(
      ffprobePath,
      [
        "-v",
        "error",
        "-select_streams",
        "v",
        "-show_frames",
        "-show_entries",
        "frame=pkt_pts_time,key_frame",
        "-of",
        "json",
        videoPath,
      ],
      {
        encoding: "utf-8",
        timeout: 20000,
        windowsHide: true,
      }
    );

    const parsed = JSON.parse(stdout);
    const frames = parsed.frames || [];
    const cutTimes: number[] = [];

    for (const frame of frames) {
      if (frame.key_frame === 1) {
        const t = parseFloat(frame.pkt_pts_time);
        if (!isNaN(t) && t > 0.3) {
          cutTimes.push(Math.round(t * 100) / 100);
        }
      }
    }

    return cutTimes;
  } catch {
    return [];
  }
}

/**
 * Detects visual scene cuts and calculates pacing metrics for a video file.
 *
 * @param videoPath Absolute or relative path to video
 * @param threshold Sensitivity threshold between 0.0 and 1.0 (default 0.3)
 * @returns Promise<SceneDetectionResult>
 */
export async function detectScenes(
  videoPath: string,
  threshold: number = 0.3
): Promise<SceneDetectionResult> {
  const resolvedPath = path.resolve(videoPath);

  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`Video file not found: ${resolvedPath}`);
  }

  const stats = fs.statSync(resolvedPath);
  if (stats.size === 0) {
    throw new Error(`Invalid video file: ${resolvedPath} is 0 bytes`);
  }

  // Extract base video metadata to ensure validity and duration
  const meta = await extractVideoMeta(resolvedPath);
  const durationSec = Math.max(0.1, meta.durationSec);

  // Clamp threshold safely to [0.0, 1.0]
  const clampedThreshold = Math.max(0.0, Math.min(1.0, threshold));

  let rawCuts: number[] = [];

  // If threshold is 1.0 (maximum resistance), return continuous shot (no cuts)
  if (clampedThreshold < 1.0) {
    const ffmpegPath = findFfmpegBinary();
    const ffmpegResult = tryFfmpegSceneDetection(ffmpegPath, resolvedPath, clampedThreshold);

    if (ffmpegResult !== null) {
      rawCuts = ffmpegResult;
    } else {
      const ffprobePath = findFfprobeBinary();
      rawCuts = tryFfprobeKeyframeDetection(ffprobePath, resolvedPath);
    }
  }

  // Filter cuts: within duration, deduplicate rapid strobe cuts (< 0.1s apart)
  const sortedCuts = rawCuts
    .filter((t) => t > 0.05 && t < durationSec - 0.05)
    .sort((a, b) => a - b);

  const filteredCuts: number[] = [];
  const MIN_CUT_GAP_SEC = 0.1;
  const MAX_ALLOWED_CUTS = 120; // Graceful capping for rapid strobe videos

  for (const cut of sortedCuts) {
    const lastCut = filteredCuts[filteredCuts.length - 1];
    if (lastCut === undefined || cut - lastCut >= MIN_CUT_GAP_SEC) {
      filteredCuts.push(Math.round(cut * 100) / 100);
      if (filteredCuts.length >= MAX_ALLOWED_CUTS) {
        break;
      }
    }
  }

  const cutsCount = filteredCuts.length;

  // Calculate cuts per minute and average shot duration with precision rounding
  const cutsPerMinute =
    durationSec > 0
      ? Math.round(((cutsCount * 60) / durationSec) * 100) / 100
      : 0;

  const averageShotDurationSec =
    Math.round((durationSec / (cutsCount + 1)) * 100) / 100;

  return {
    videoPath: resolvedPath,
    durationSec: Math.round(durationSec * 100) / 100,
    cuts: filteredCuts,
    cutsCount,
    cutsPerMinute,
    averageShotDurationSec: Math.max(0.1, averageShotDurationSec),
  };
}

/**
 * Alias export for detectScenes
 */
export const detectSceneCuts = detectScenes;
