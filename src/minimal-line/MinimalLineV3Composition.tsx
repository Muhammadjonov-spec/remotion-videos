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
  type WordTiming,
} from "./components/Primitives";
import { MinimalLine16Scenes, type SceneSlot } from "./components/MinimalLine16Scenes";
import { MinimalV3AudioLayer } from "./components/MinimalV3AudioLayer";
import { MINIMAL_THEME } from "./theme";

export const MinimalLineV3Schema = z.object({
  fps: z.number().default(30),
  totalFrames: z.number().default(933),
  audioSrc: z.string().optional(),
  scenes: z.array(
    z.object({
      id: z.string(),
      index: z.number(),
      startFrame: z.number(),
      endFrame: z.number(),
      durationFrames: z.number(),
    })
  ),
  words: z.array(
    z.object({
      word: z.string(),
      startMs: z.number(),
      endMs: z.number(),
      startFrame: z.number(),
      endFrame: z.number(),
    })
  ),
  speechEnvelope: z.array(z.number()).optional(),
});

export type MinimalLineV3Props = z.infer<typeof MinimalLineV3Schema>;

export const MinimalLineV3Composition: React.FC<MinimalLineV3Props> = ({
  scenes,
  words,
  speechEnvelope,
  audioSrc,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const cameraPanX = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MINIMAL_THEME.ease.inOut,
  });

  return (
    <MinimalFontLoader>
      <AbsoluteFill>
        <DottedPaperBg cameraPanX={cameraPanX} />
        <MinimalLine16Scenes scenes={scenes as SceneSlot[]} speechEnvelope={speechEnvelope} />
        <MinimalCaptions words={words as WordTiming[]} />
        <PaperGrade />
        <PaperGrain />
        <PaperVignette />
        <MinimalV3AudioLayer scenes={scenes as SceneSlot[]} audioSrc={audioSrc} />
      </AbsoluteFill>
    </MinimalFontLoader>
  );
};
