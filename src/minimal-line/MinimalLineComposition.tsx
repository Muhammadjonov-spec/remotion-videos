import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import {
  DottedPaperBg,
  MinimalCaptions,
  MinimalFontLoader,
  PaperGrade,
  PaperGrain,
  PaperVignette,
  type BeatTiming,
  type WordTiming,
} from "./components/Primitives";
import { MinimalLineStage } from "./components/MinimalLineStage";
import { MinimalAudioLayer } from "./components/MinimalAudioLayer";
import { MINIMAL_THEME } from "./theme";

export const MinimalLineSchema = z.object({
  fps: z.number().default(30),
  totalFrames: z.number().default(1792),
  audioSrc: z.string().optional(),
  ctaSubline: z.string().optional(),
  speechEnvelope: z.array(z.number()).optional(),
  beats: z.array(
    z.object({
      id: z.string(),
      text: z.string(),
      startMs: z.number(),
      speechEndMs: z.number(),
      endMs: z.number(),
      startFrame: z.number(),
      endFrame: z.number(),
    })
  ),
  words: z.array(
    z.object({
      word: z.string(),
      startMs: z.number(),
      endMs: z.number(),
      startFrame: z.number(),
      endFrame: z.number(),
      beatId: z.string().optional(),
    })
  ),
});

export type MinimalLineProps = z.infer<typeof MinimalLineSchema>;

export const MinimalLineComposition: React.FC<MinimalLineProps> = ({
  beats,
  words,
  audioSrc,
  ctaSubline,
  speechEnvelope,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Gentle camera horizontal drift across the continuous stage
  const cameraPanX = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MINIMAL_THEME.ease.inOut,
  });

  return (
    <MinimalFontLoader>
      <AbsoluteFill>
        {/* Layer 1: Dotted warm paper background */}
        <DottedPaperBg cameraPanX={cameraPanX} />

        {/* Layer 2 & 3: Continuous Minimal Line SVG stage + kinetic editorial headlines */}
        <MinimalLineStage
          beats={beats as BeatTiming[]}
          speechEnvelope={speechEnvelope}
          ctaSubline={ctaSubline}
        />

        {/* Layer 3b: Safe-zone editorial captions synced to VO */}
        <MinimalCaptions words={words as WordTiming[]} />

        {/* Layer 4: Subtle warm paper grade */}
        <PaperGrade />

        {/* Layer 5: Procedural paper grain + soft edge vignette */}
        <PaperGrain />
        <PaperVignette />

        {/* Audio: -14 LUFS voiceover + ducked BGM + minimal SFX */}
        <MinimalAudioLayer
          beats={beats as BeatTiming[]}
          words={words as WordTiming[]}
          audioSrc={audioSrc}
        />
      </AbsoluteFill>
    </MinimalFontLoader>
  );
};
