import * as fs from "node:fs";
import * as path from "node:path";
import { execFileSync } from "node:child_process";

export interface VideoAudioMeta {
  sampleRate: number;
  channels: number;
  codec?: string;
}

export interface VideoMeta {
  filePath: string;
  durationSec: number;
  width: number;
  height: number;
  aspectRatio: string;
  fps: number;
  bitrateKbps?: number;
  codec?: string;
  hasAudio: boolean;
  audio?: VideoAudioMeta;
}

/**
 * Locate the ffprobe executable from PATH, environment, or bundled Remotion compositor.
 */
export function findFfprobeBinary(): string {
  if (process.env.FFPROBE_PATH && fs.existsSync(process.env.FFPROBE_PATH)) {
    return process.env.FFPROBE_PATH;
  }

  // Check potential paths for bundled Remotion compositor binaries
  const possiblePaths = [
    path.resolve(process.cwd(), "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffprobe.exe"),
    path.resolve(__dirname, "../../node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe"),
    path.resolve(process.cwd(), "node_modules", "@remotion", "compositor-linux-x64-gnu", "ffprobe"),
    path.resolve(process.cwd(), "node_modules", "@remotion", "compositor-darwin-x64", "ffprobe"),
    path.resolve(process.cwd(), "node_modules", "@remotion", "compositor-darwin-arm64", "ffprobe"),
  ];

  for (const candidate of possiblePaths) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return "ffprobe";
}

/**
 * Parses fractional frame rate string (e.g. "30/1", "60000/1001") into a floating point number.
 */
function parseFps(fpsString?: string): number {
  if (!fpsString) return 30;
  if (fpsString.includes("/")) {
    const [num, den] = fpsString.split("/").map(Number);
    if (den && den > 0 && !isNaN(num) && !isNaN(den)) {
      return Math.round((num / den) * 100) / 100;
    }
  }
  const parsed = parseFloat(fpsString);
  return isNaN(parsed) || parsed <= 0 ? 30 : parsed;
}

/**
 * Calculates simplified aspect ratio label (e.g. "9:16", "16:9", "1:1") or standard reduced fraction.
 */
function calculateAspectRatio(width: number, height: number): string {
  if (width === 1080 && height === 1920) return "9:16";
  if (width === 1920 && height === 1080) return "16:9";
  if (width === height) return "1:1";

  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(width, height);
  if (divisor > 0) {
    return `${width / divisor}:${height / divisor}`;
  }
  return `${width}:${height}`;
}

/**
 * Extracts complete technical metadata from a video file using ffprobe.
 * Fails gracefully with clear errors for non-existent, 0-byte, or corrupted files.
 *
 * @param filePath Absolute or relative path to the video file
 * @returns Promise<VideoMeta>
 */
export async function extractVideoMeta(filePath: string): Promise<VideoMeta> {
  const resolvedPath = path.resolve(filePath);

  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`Video file not found: ${resolvedPath}`);
  }

  const stats = fs.statSync(resolvedPath);
  if (stats.size === 0) {
    throw new Error(`Invalid video file: ${resolvedPath} is 0 bytes`);
  }

  const ffprobePath = findFfprobeBinary();

  let ffprobeOutput = "";
  try {
    const stdout = execFileSync(
      ffprobePath,
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration,bit_rate:stream=index,codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels",
        "-of",
        "json",
        resolvedPath,
      ],
      {
        encoding: "utf-8",
        timeout: 15000,
        windowsHide: true,
      }
    );
    ffprobeOutput = stdout;
  } catch (err: any) {
    throw new Error(
      `Failed to extract metadata from ${resolvedPath}: ${err.message || String(err)}`
    );
  }

  let probeData: any;
  try {
    probeData = JSON.parse(ffprobeOutput);
  } catch (e) {
    throw new Error(`Failed to parse ffprobe JSON output for ${resolvedPath}`);
  }

  const streams: any[] = probeData.streams || [];
  const videoStream = streams.find((s) => s.codec_type === "video");

  if (!videoStream) {
    throw new Error(`Failed to extract metadata: not a valid video file (no video stream found in ${resolvedPath})`);
  }

  const audioStream = streams.find((s) => s.codec_type === "audio");

  const durationSecRaw =
    probeData.format?.duration || videoStream.duration || (audioStream ? audioStream.duration : undefined);
  const durationSec = durationSecRaw ? Math.max(0.001, parseFloat(durationSecRaw)) : 0.001;

  const width = parseInt(videoStream.width, 10);
  const height = parseInt(videoStream.height, 10);

  if (isNaN(width) || isNaN(height) || width <= 0 || height <= 0) {
    throw new Error(`Invalid video stream dimensions (${videoStream.width}x${videoStream.height}) in ${resolvedPath}`);
  }

  const fps = parseFps(videoStream.r_frame_rate);
  const aspectRatio = calculateAspectRatio(width, height);

  const rawBitrate = probeData.format?.bit_rate || videoStream.bit_rate;
  const bitrateKbps = rawBitrate ? Math.round(parseInt(rawBitrate, 10) / 1000) : undefined;
  const codec = videoStream.codec_name || undefined;

  const hasAudio = Boolean(audioStream);
  let audio: VideoAudioMeta | undefined = undefined;

  if (hasAudio && audioStream) {
    const sampleRate = parseInt(audioStream.sample_rate, 10) || 44100;
    const channels = parseInt(audioStream.channels, 10) || 2;
    audio = {
      sampleRate,
      channels,
      ...(audioStream.codec_name ? { codec: audioStream.codec_name } : {}),
    };
  }

  const result: VideoMeta = {
    filePath: resolvedPath,
    durationSec: Math.round(durationSec * 1000) / 1000,
    width,
    height,
    aspectRatio,
    fps,
    hasAudio,
    ...(bitrateKbps !== undefined ? { bitrateKbps } : {}),
    ...(codec !== undefined ? { codec } : {}),
    ...(audio !== undefined ? { audio } : {}),
  };

  return result;
}
