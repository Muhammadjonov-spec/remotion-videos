import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { resolveStylePreset } from "../../dna/style-registry";
import { MinimalFontLoader, type WordTiming } from "../../minimal-line/components/Primitives";
import { MinimalV3AudioLayer } from "../../minimal-line/components/MinimalV3AudioLayer";
import { MINIMAL_THEME } from "../../minimal-line/theme";
import { StyledBackdrop, StyledCaptions, StyledGradeAndGrain, StyledTopHeader } from "./StyledBackdrop";
import { StyledScenes, type StyledSceneItem } from "./StyledScenes";

export const HybridNodeSchema = z.object({
  x: z.number(),
  y: z.number(),
  label: z.string(),
  sublabel: z.string().optional(),
  active: z.boolean().optional(),
  delay: z.number().optional(),
});

export const HybridPathSchema = z.object({
  d: z.string(),
  dashed: z.boolean().optional(),
  highlight: z.boolean().optional(),
  delay: z.number().optional(),
});

export const StyledSceneSchema = z.object({
  id: z.string(),
  template: z.string(),
  index: z.number(),
  startFrame: z.number(),
  endFrame: z.number(),
  durationFrames: z.number(),
  title: z.string().optional(),
  highlightWord: z.string().optional(),
  subtitle: z.string().optional(),
  statValue: z.string().optional(),
  statTarget: z.number().optional(),
  statSuffix: z.string().optional(),
  leftLabel: z.string().optional(),
  rightLabel: z.string().optional(),
  imageSrc: z.string().optional(),
  effect: z.enum(["none", "steam", "rain", "glow", "pulse"]).optional(),
  zoomDirection: z.enum(["in", "out", "pan"]).optional(),
  badgeText: z.string().optional(),
  nodes: z.array(HybridNodeSchema).optional(),
  paths: z.array(HybridPathSchema).optional(),
});

export const StyledReelsSchema = z.object({
  fps: z.number().default(30),
  totalFrames: z.number().default(933),
  styleId: z.string().default("08-minimal-line"),
  audioSrc: z.string().default("minimal-line-v3/voiceover_mix.wav"),
  topicTitle: z.string().optional(),
  accountHandle: z.string().optional(),
  scenes: z.array(StyledSceneSchema),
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

export type StyledReelsProps = z.infer<typeof StyledReelsSchema>;

export const StyledReelsComposition: React.FC<StyledReelsProps> = ({
  styleId,
  topicTitle,
  accountHandle = "@muhammadjonov.tech",
  scenes,
  words,
  speechEnvelope,
  audioSrc,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const activeStyle = resolveStylePreset(styleId);

  const cameraPanX = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MINIMAL_THEME.ease.inOut,
  });

  return (
    <MinimalFontLoader>
      <AbsoluteFill>
        <StyledBackdrop style={activeStyle} cameraPanX={cameraPanX} />
        <StyledTopHeader
          style={activeStyle}
          topicTitle={topicTitle}
          accountHandle={accountHandle}
        />
        <StyledScenes
          scenes={scenes as StyledSceneItem[]}
          style={activeStyle}
          speechEnvelope={speechEnvelope}
        />
        <StyledCaptions words={words as WordTiming[]} style={activeStyle} />
        <StyledGradeAndGrain style={activeStyle} />
        <MinimalV3AudioLayer
          scenes={scenes.map((s) => ({
            id: s.id,
            index: s.index,
            startFrame: s.startFrame,
            endFrame: s.endFrame,
            durationFrames: s.durationFrames,
          }))}
          audioSrc={audioSrc}
        />
      </AbsoluteFill>
    </MinimalFontLoader>
  );
};
