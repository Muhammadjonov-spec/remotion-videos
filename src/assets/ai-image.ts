/**
 * src/assets/ai-image.ts
 * AI Image Fallback Generator targeting 1080x1920 Portrait Dimensions (Micro 4.2)
 *
 * Enforces:
 * - 1080x1920 portrait dimensions
 * - Zero-cost Pollinations.ai / Flux endpoint
 * - Disk caching in cache/visuals/
 * - Offline / failure fallback generating clean SVG visual card
 * - Export: generateAiImage
 */

import * as fs from "node:fs";
import * as path from "node:path";
import axios from "axios";

export interface AiImageOptions {
  prompt: string;
  sceneId?: number | string | undefined;
  width?: number | undefined;
  height?: number | undefined;
  timeoutMs?: number | undefined;
}

export interface AiImageResult {
  filePath: string;
  source: "pollinations" | "local-fallback";
  width: number;
  height: number;
}

/**
 * Generate a local SVG fallback image when offline
 */
function createLocalSvgFallback(filePath: string, prompt: string, width = 1080, height = 1920): void {
  const cleanPrompt = prompt.replace(/[<>&"]/g, " ").slice(0, 80);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0F172A" />
      <stop offset="50%" stop-color="#1E1B4B" />
      <stop offset="100%" stop-color="#020617" />
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)" />
  <circle cx="540" cy="960" r="480" fill="url(#glow)" />
  <text x="540" y="900" font-family="Montserrat, sans-serif" font-size="52" font-weight="900" fill="#F8FAFC" text-anchor="middle">
    ${cleanPrompt}
  </text>
  <text x="540" y="980" font-family="Inter, sans-serif" font-size="28" font-weight="600" fill="#94A3B8" text-anchor="middle">
    AI Visual Generator
  </text>
</svg>`;
  fs.writeFileSync(filePath, svg, "utf-8");
}

/**
 * Generate 1080x1920 portrait visual using Pollinations.ai or offline fallback
 */
export async function generateAiImage(
  options: AiImageOptions | string,
  sceneId?: number | string
): Promise<string> {
  const prompt = typeof options === "string" ? options : options.prompt;
  const sId = typeof options === "object" && options.sceneId !== undefined ? options.sceneId : sceneId;
  const width = typeof options === "object" && options.width ? options.width : 1080;
  const height = typeof options === "object" && options.height ? options.height : 1920;
  const timeoutMs = typeof options === "object" && options.timeoutMs ? options.timeoutMs : 12000;

  const cacheDir = path.resolve(process.cwd(), "cache", "visuals");
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  const prefix = sId !== undefined ? `scene_${sId}` : `ai_${prompt.toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 24)}`;
  const targetFile = path.join(cacheDir, `${prefix}.jpg`);
  const targetSvg = path.join(cacheDir, `${prefix}.svg`);

  // Check cache
  if (fs.existsSync(targetFile) && fs.statSync(targetFile).size > 1024) {
    console.log(`[AI-Image] Found cached image: ${targetFile}`);
    return targetFile;
  }
  if (fs.existsSync(targetSvg) && fs.statSync(targetSvg).size > 100) {
    console.log(`[AI-Image] Found cached svg image: ${targetSvg}`);
    return targetSvg;
  }

  // Pollinations.ai free API endpoint (1080x1920)
  const encoded = encodeURIComponent(`${prompt}, high detail, 9:16 vertical, photorealistic, 8k cinematic`);
  const pollinationsUrl = `https://image.pollinations.ai/prompt/${encoded}?width=${width}&height=${height}&model=flux&nologo=true`;

  console.log(`[AI-Image] Requesting 1080x1920 image from pollinations.ai for: "${prompt.slice(0, 40)}..."`);
  try {
    const response = await axios.get(pollinationsUrl, {
      responseType: "arraybuffer",
      timeout: timeoutMs,
    });

    if (response.data && response.data.length > 2048) {
      fs.writeFileSync(targetFile, Buffer.from(response.data));
      console.log(`[AI-Image] Successfully saved image: ${targetFile} (${response.data.length} bytes)`);
      return targetFile;
    }
  } catch (err: unknown) {
    console.warn(`[AI-Image] Pollinations network warning: ${err instanceof Error ? err.message : String(err)}. Creating local card.`);
  }

  // Offline / Network Failure Fallback: Generate local 1080x1920 visual SVG
  createLocalSvgFallback(targetSvg, prompt, width, height);
  console.log(`[AI-Image] Generated local fallback visual card: ${targetSvg}`);
  return targetSvg;
}
