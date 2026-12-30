/**
 * src/assets/fetcher.ts
 * 3-Tier Visual Asset Cascade Coordinator (Micro 4.4)
 *
 * Tier 1: Pexels API 9:16 vertical HD stock video
 * Tier 2: Pollinations / Flux AI image generation (1080x1920)
 * Tier 3: 2D Kinetic SVG vector components (offline guaranteed)
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { fetchPexelsVideo } from "./pexels";
import { generateAiImage } from "./ai-image";
import type { SceneItem } from "../dna/schema";

export interface ResolvedVisual {
  sceneId: number;
  type: "video" | "image" | "kinetic-svg";
  filePath?: string | undefined;
  query: string;
}

/**
 * Coordinate visual asset fetching with automatic 3-tier fallback
 */
export async function fetchVisualAssetForScene(
  scene: SceneItem
): Promise<ResolvedVisual> {
  const query =
    (scene.searchKeywords && scene.searchKeywords.length > 0)
      ? scene.searchKeywords.join(" ")
      : scene.text.slice(0, 50);

  // If scene explicitly asks for kinetic SVG, skip external fetch
  if (scene.visualType === "kinetic-svg") {
    return {
      sceneId: scene.id,
      type: "kinetic-svg",
      query,
    };
  }

  // Tier 1: Try Pexels Stock Video
  try {
    const videoResult = await fetchPexelsVideo({
      query,
      sceneId: scene.id,
      timeoutMs: 6000,
    });

    if (videoResult && fs.existsSync(videoResult.filePath)) {
      return {
        sceneId: scene.id,
        type: "video",
        filePath: videoResult.filePath,
        query,
      };
    }
  } catch (err: unknown) {
    console.warn(`[AssetCascade] Tier 1 (Pexels) failed for scene ${scene.id}: ${err}`);
  }

  // Tier 2: Try AI Image Generator
  try {
    const prompt = scene.imagePrompt || query;
    const imagePath = await generateAiImage(prompt, scene.id);

    if (imagePath && fs.existsSync(imagePath)) {
      return {
        sceneId: scene.id,
        type: "image",
        filePath: imagePath,
        query,
      };
    }
  } catch (err: unknown) {
    console.warn(`[AssetCascade] Tier 2 (AI Image) failed for scene ${scene.id}: ${err}`);
  }

  // Tier 3: Guaranteed 2D Kinetic SVG Fallback
  return {
    sceneId: scene.id,
    type: "kinetic-svg",
    query,
  };
}

/**
 * Batch resolve visual assets for storyboard scenes
 */
export async function resolveAllSceneVisuals(
  scenes: SceneItem[]
): Promise<ResolvedVisual[]> {
  const results: ResolvedVisual[] = [];
  for (const scene of scenes) {
    const visual = await fetchVisualAssetForScene(scene);
    results.push(visual);
  }
  return results;
}
