/**
 * src/remotion/Root.tsx
 * Remotion Root Registry (1080x1920, 30fps)
 */

import React from "react";
import { Composition } from "remotion";
import { z } from "zod";
import { MainComposition, type MainCompositionProps } from "./MainComposition";
import {
  StyledReelsComposition,
  StyledReelsSchema,
  type StyledReelsProps,
} from "../pipeline/reels/StyledReelsComposition";
import defaultStyleDna from "../dna/style-dna.json";

export const defaultCompositionProps: MainCompositionProps = {
  subtitles: [
    {
      word: "Hello",
      startMs: 100,
      endMs: 420,
      startFrame: 3,
      endFrame: 13,
      highlight: false,
    },
    {
      word: "Creators",
      startMs: 440,
      endMs: 900,
      startFrame: 13,
      endFrame: 27,
      highlight: true,
    },
  ],
  scenes: [
    {
      id: 1,
      type: "hook",
      text: "Hello Creators",
      visualType: "kinetic-svg",
      durationSec: 3,
    },
  ],
  styleDna: defaultStyleDna as any,
  audioSrc: "",
  bgmSrc: "",
  fps: 30,
};

export const defaultStyledReelsProps: StyledReelsProps = {
  fps: 30,
  totalFrames: 180,
  styleId: "08-minimal-line",
  topicTitle: "HOW IT WORKS",
  accountHandle: "@muhammadjonov.tech",
  audioSrc: "",
  scenes: [
    {
      id: "demo_01",
      template: "generic-headline",
      index: 1,
      startFrame: 0,
      endFrame: 90,
      durationFrames: 90,
      subtitle: "CONCEPT",
      title: "Why 1% daily beats big bursts",
      highlightWord: "1%",
    },
    {
      id: "demo_02",
      template: "s16_comment_cta",
      index: 2,
      startFrame: 90,
      endFrame: 180,
      durationFrames: 90,
      subtitle: "STARTER WORKFLOW",
      title: "Comment below:",
      rightLabel: "START",
      badgeText: "Get the full episode.json template",
      leftLabel: "SUBSCRIBE",
    },
  ],
  words: [
    { word: "Why", startMs: 100, endMs: 400, startFrame: 3, endFrame: 12 },
    { word: "1%", startMs: 420, endMs: 800, startFrame: 13, endFrame: 24 },
    { word: "daily", startMs: 820, endMs: 1300, startFrame: 25, endFrame: 39 },
    { word: "compounds.", startMs: 1320, endMs: 2100, startFrame: 40, endFrame: 63 },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainComposition"
        component={MainComposition as any}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        schema={z.any()}
        defaultProps={defaultCompositionProps}
        calculateMetadata={({ props }: { props: MainCompositionProps }) => {
          const fps = props.fps || 30;
          const scenesFrames = (props.scenes || []).reduce(
            (sum, s) => sum + Math.max(15, Math.round((s.durationSec || 2.5) * fps)),
            0
          );
          const lastSubFrame =
            props.subtitles && props.subtitles.length > 0
              ? (props.subtitles[props.subtitles.length - 1]?.endFrame ?? 0) + 20
              : 0;
          const envFrames = props.speechEnvelope ? props.speechEnvelope.length + 15 : 0;
          const totalFrames = Math.max(90, scenesFrames, lastSubFrame, envFrames);
          return {
            durationInFrames: totalFrames,
            fps,
          };
        }}
      />
      <Composition
        id="StyledReelsWorkflow"
        component={StyledReelsComposition}
        durationInFrames={defaultStyledReelsProps.totalFrames}
        fps={30}
        width={1080}
        height={1920}
        schema={StyledReelsSchema}
        defaultProps={defaultStyledReelsProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: Math.max(60, props.totalFrames || defaultStyledReelsProps.totalFrames),
          fps: props.fps || 30,
        })}
      />
    </>
  );
};

export default RemotionRoot;
