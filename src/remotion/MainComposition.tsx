/**
 * src/remotion/MainComposition.tsx
 * Main Remotion Timeline Composition (Micro 5.1)
 *
 * Coordinates:
 * - VideoLayer: Visual scenes timeline & Ken Burns zooms
 * - SubtitleLayer: Karaoke word-level synchronized subtitles with Uzbek UTF-8 support
 * - AudioLayer: Voiceover, ducked BGM, and SFX transition triggers
 */

import React from "react";
import { AbsoluteFill } from "remotion";
import type { SubtitleWord, SceneItem, StyleDna } from "../dna/schema";
import { VideoLayer } from "./components/VideoLayer";
import { SubtitleLayer } from "./components/SubtitleLayer";
import { AudioLayer } from "./components/AudioLayer";

export interface MainCompositionProps {
  subtitles: SubtitleWord[];
  scenes: SceneItem[];
  styleDna: StyleDna;
  audioSrc?: string | undefined;
  bgmSrc?: string | undefined;
  speechEnvelope?: number[] | undefined;
  fps?: number | undefined;
}

export const MainComposition: React.FC<MainCompositionProps> = ({
  subtitles = [],
  scenes = [],
  styleDna,
  audioSrc,
  bgmSrc,
  speechEnvelope,
  fps = 30,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: styleDna?.colorPalette?.background || "#0D0D11",
        overflow: "hidden",
      }}
    >
      {/* 1. Visual Scenes Layer (Talking Character, Pexels videos, AI images, Ken Burns) */}
      <VideoLayer
        scenes={scenes}
        styleDna={styleDna}
        speechEnvelope={speechEnvelope}
        fps={fps}
      />

      {/* 2. Subtitles Layer (Dynamic Karaoke Pop-in & Active Word Highlight) */}
      <SubtitleLayer
        subtitles={subtitles}
        styleDna={styleDna}
      />

      {/* 3. Audio Layer (Voiceover, Ducked BGM, SFX cues) */}
      <AudioLayer
        voiceoverSrc={audioSrc}
        bgmSrc={bgmSrc}
        subtitles={subtitles}
        scenes={scenes}
        styleDna={styleDna}
        fps={fps}
      />
    </AbsoluteFill>
  );
};
