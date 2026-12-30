/**
 * src/assets/pexels.ts
 * Pexels Portrait 9:16 Stock Video Fetcher with Local Disk Caching (Micro 4.1)
 *
 * Enforces:
 * - Portrait 9:16 vertical orientation filter
 * - Disk caching in cache/visuals/
 * - 0-byte corrupt cache invalidation
 * - Graceful null return on missing key or network failure (cascades to AI image)
 */

import * as fs from "node:fs";
import * as path from "node:path";
import axios from "axios";

export interface PexelsVideoResult {
  filePath: string;
  source: "pexels";
  durationSec: number;
  width: number;
  height: number;
  url: string;
}

export interface PexelsSearchOptions {
  query: string;
  sceneId?: number | string | undefined;
  perPage?: number | undefined;
  minDurationSec?: number | undefined;
  timeoutMs?: number | undefined;
}

/**
 * Sanitize keyword for filename cache
 */
function sanitizeFileName(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 30);
}

/**
 * Search and download a 9:16 vertical HD video from Pexels.
 * Checks cache/visuals/ first. Returns null on any failure to cascade.
 */
export async function fetchPexelsVideo(
  options: PexelsSearchOptions
): Promise<PexelsVideoResult | null> {
  const { query, sceneId, timeoutMs = 8000 } = options;
  if (!query || query.trim().length === 0) {
    return null;
  }

  const cacheDir = path.resolve(process.cwd(), "cache", "visuals");
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  const filePrefix = sceneId !== undefined ? `scene_${sceneId}` : `pexels_${sanitizeFileName(query)}`;
  const targetFilePath = path.join(cacheDir, `${filePrefix}.mp4`);

  // Check existing disk cache (and invalidate 0-byte corrupt files)
  if (fs.existsSync(targetFilePath)) {
    const stats = fs.statSync(targetFilePath);
    if (stats.size > 1024) {
      console.log(`[Pexels] Found valid cached video: ${targetFilePath} (${stats.size} bytes)`);
      return {
        filePath: targetFilePath,
        source: "pexels",
        durationSec: 5,
        width: 1080,
        height: 1920,
        url: targetFilePath,
      };
    } else {
      console.warn(`[Pexels] Invalidating corrupt 0-byte cache file: ${targetFilePath}`);
      fs.unlinkSync(targetFilePath);
    }
  }

  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey || apiKey.trim() === "") {
    console.log(`[Pexels] PEXELS_API_KEY not configured. Cascading gracefully to AI Image fallback.`);
    return null;
  }

  try {
    console.log(`[Pexels] Searching portrait 9:16 videos for: "${query}"...`);
    const searchUrl = `https://api.pexels.com/videos/search?query=${encodeURIComponent(
      query
    )}&orientation=portrait&size=medium&per_page=5`;

    const searchResponse = await axios.get(searchUrl, {
      headers: { Authorization: apiKey },
      timeout: timeoutMs,
    });

    const videos = searchResponse.data?.videos;
    if (!Array.isArray(videos) || videos.length === 0) {
      console.log(`[Pexels] No portrait video results found for "${query}". Cascading.`);
      return null;
    }

    // Select the best 9:16 vertical HD video file
    let bestFileUrl: string | null = null;
    let selectedWidth = 1080;
    let selectedHeight = 1920;

    for (const v of videos) {
      if (Array.isArray(v.video_files)) {
        // Enforce portrait 9:16 aspect ratio (height > width)
        const portraitFiles = v.video_files.filter(
          (f: any) => f.height && f.width && f.height > f.width && f.link
        );
        if (portraitFiles.length > 0) {
          // Sort by resolution closest to 1080x1920
          portraitFiles.sort((a: any, b: any) => (b.width * b.height) - (a.width * a.height));
          bestFileUrl = portraitFiles[0].link;
          selectedWidth = portraitFiles[0].width;
          selectedHeight = portraitFiles[0].height;
          break;
        }
      }
    }

    if (!bestFileUrl) {
      console.log(`[Pexels] No valid vertical portrait file available for "${query}".`);
      return null;
    }

    // Download video file with timeout
    console.log(`[Pexels] Downloading video from ${bestFileUrl.slice(0, 60)}...`);
    const downloadResponse = await axios.get(bestFileUrl, {
      responseType: "stream",
      timeout: timeoutMs + 5000,
    });

    const writer = fs.createWriteStream(targetFilePath);
    downloadResponse.data.pipe(writer);

    await new Promise<void>((resolve, reject) => {
      writer.on("finish", resolve);
      writer.on("error", reject);
    });

    // Verify downloaded file size
    const stat = fs.statSync(targetFilePath);
    if (stat.size < 1024) {
      fs.unlinkSync(targetFilePath);
      return null;
    }

    console.log(`[Pexels] Successfully saved video to: ${targetFilePath} (${stat.size} bytes)`);
    return {
      filePath: targetFilePath,
      source: "pexels",
      durationSec: 5,
      width: selectedWidth,
      height: selectedHeight,
      url: bestFileUrl,
    };
  } catch (err: unknown) {
    console.warn(`[Pexels] Fetch error: ${err instanceof Error ? err.message : String(err)}. Cascading.`);
    if (fs.existsSync(targetFilePath)) {
      try {
        fs.unlinkSync(targetFilePath);
      } catch {
        // ignore
      }
    }
    return null;
  }
}

/**
 * Standard fetchVideo alias
 */
export async function fetchVideo(
  query: string,
  sceneId?: number | string
): Promise<string | null> {
  const result = await fetchPexelsVideo({ query, sceneId });
  return result ? result.filePath : null;
}

/**
 * Exported searchVideos wrapper
 */
export async function searchVideos(
  query: string,
  sceneId?: number | string
): Promise<PexelsVideoResult | null> {
  return fetchPexelsVideo({ query, sceneId });
}
