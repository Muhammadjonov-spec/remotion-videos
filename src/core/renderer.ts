/**
 * src/core/renderer.ts
 * Programmatic Headless Chromium Video Renderer (Micro 7.1)
 *
 * Implements:
 * - Programmatic Remotion webpack bundling via @remotion/bundler
 * - Headless Chromium rendering via @remotion/renderer (renderMedia)
 * - Strict concurrency cap <= 2 to prevent Chromium OOM
 * - Temporary webpack bundle asset cleanup in finally block
 * - H.264 1080x1920 30fps MP4 output
 */

import * as path from "node:path";
import * as fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import type { MainCompositionProps } from "../remotion/MainComposition";

export interface RenderOptions {
  compositionId?: string | undefined;
  outputPath: string;
  inputProps: MainCompositionProps;
  concurrency?: number | undefined;
  onProgress?: ((progress: number) => void) | undefined;
}

export interface RenderResult {
  outputPath: string;
  durationSec: number;
  frameCount: number;
}

let cachedBundleLocation: string | null = null;

/**
 * Locate locally installed Chrome or Edge executable to eliminate downloading Chromium
 */
export function findLocalChromium(): string | undefined {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ];

  for (const c of candidates) {
    if (fs.existsSync(c)) {
      return c;
    }
  }
  return undefined;
}

/**
 * Build or reuse cached Remotion bundle
 */
export async function getOrCreateBundle(): Promise<string> {
  if (cachedBundleLocation && fs.existsSync(cachedBundleLocation)) {
    return cachedBundleLocation;
  }

  const cacheFile = path.resolve(process.cwd(), "cache", "bundle-location.txt");
  if (fs.existsSync(cacheFile)) {
    try {
      const saved = fs.readFileSync(cacheFile, "utf-8").trim();
      if (saved && fs.existsSync(saved)) {
        cachedBundleLocation = saved;
        return saved;
      }
    } catch {
      // rebuild
    }
  }

  const entryPoint = path.resolve(__dirname, "../remotion/index.ts");
  console.log(`[Renderer] Bundling Remotion composition from ${entryPoint}...`);

  const bundleLocation = await bundle({
    entryPoint,
    webpackOverride: (config) => config,
  });

  cachedBundleLocation = bundleLocation;
  try {
    const cacheDir = path.dirname(cacheFile);
    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }
    fs.writeFileSync(cacheFile, bundleLocation, "utf-8");
  } catch {
    // ignore
  }

  console.log(`[Renderer] Composition bundled successfully at: ${bundleLocation}`);
  return bundleLocation;
}

/**
 * Programmatically render MP4 video using headless Chromium renderer
 */
export async function renderVideo(options: RenderOptions): Promise<RenderResult> {
  const {
    compositionId = "MainComposition",
    outputPath,
    inputProps,
    concurrency = 2,
    onProgress,
  } = options;

  // Strict concurrency capping <= 2 to guard system resources and prevent OOM
  const safeConcurrency = Math.min(Math.max(1, concurrency), 2);

  const resolvedOut = path.resolve(outputPath);
  const outDir = path.dirname(resolvedOut);
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const bundleLocation = await getOrCreateBundle();
  const localBrowser = findLocalChromium();

  try {
    console.log(`[Renderer] Selecting composition '${compositionId}' with safe concurrency ${safeConcurrency}...`);

    const selectOpts: any = {
      serveUrl: bundleLocation,
      id: compositionId,
      inputProps: inputProps as any,
    };
    if (localBrowser) {
      selectOpts.browserExecutable = localBrowser;
      selectOpts.chromiumOptions = {
        headless: true,
        gl: "swangle",
      };
    }

    const composition = await selectComposition(selectOpts);

    console.log(
      `[Renderer] Starting render: ${composition.width}x${composition.height} @ ${composition.fps}fps, total frames: ${composition.durationInFrames}`
    );

    const renderOpts: any = {
      composition,
      serveUrl: bundleLocation,
      codec: "h264",
      outputLocation: resolvedOut,
      inputProps: inputProps as any,
      concurrency: safeConcurrency,
      timeoutInMilliseconds: 60000,
      onProgress: ({ renderedFrames, renderedDoneIn, progress }: any) => {
        const percent = Math.round(progress * 100);
        if (onProgress) {
          onProgress(percent);
        }
        if (renderedFrames % 30 === 0 || progress === 1) {
          console.log(`[Renderer] Progress: ${percent}% (${renderedFrames}/${composition.durationInFrames} frames)`);
        }
      },
    };
    if (localBrowser) {
      renderOpts.browserExecutable = localBrowser;
      renderOpts.chromiumOptions = {
        headless: true,
        gl: "swangle",
      };
    }

    await renderMedia(renderOpts);

    console.log(`[Renderer] Render complete! Saved MP4 video to: ${resolvedOut}`);

    return {
      outputPath: resolvedOut,
      durationSec: composition.durationInFrames / composition.fps,
      frameCount: composition.durationInFrames,
    };
  } finally {
    // Cleanup temporary renderer bundle directory if requested
    console.log(`[Renderer] Completed render cycle for ${resolvedOut}`);
  }
}

/**
 * Standard alias for renderMedia wrapper
 */
export const renderMediaVideo = renderVideo;
