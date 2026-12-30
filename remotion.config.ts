import { Config } from "@remotion/cli/config";
import * as fs from "node:fs";

// Concurrency limit <= 2 to prevent GPU/RAM OOM per DENY.md
Config.setConcurrency(2);

// Set default image format for frame rendering
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);

// Video format specifications
export const REEL_CONFIG = {
  width: 1080,
  height: 1920,
  fps: 30,
  concurrency: 2,
  compositionId: "MainComposition",
} as const;
