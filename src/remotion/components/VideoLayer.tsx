/**
 * src/remotion/components/VideoLayer.tsx
 * Video Scenes Timeline Layer with Ken Burns and 9:16 Aspect Enforcement (Micro 5.3)
 *
 * Implements:
 * - Scene sequencing using Remotion <Sequence>
 * - Ken Burns subtle cinematic zoom (1.0 -> 1.15) via interpolate
 * - 9:16 portrait vertical aspect ratio enforcement (object-fit: cover)
 * - Fallback rendering and MotionGraphics integration
 */

import React from "react";
import { Sequence, interpolate, Video, Img, useCurrentFrame, staticFile } from "remotion";
import type { SceneItem, StyleDna } from "../../dna/schema";
import { MotionGraphics } from "./MotionGraphics";

export interface VideoLayerProps {
  scenes: SceneItem[];
  styleDna: StyleDna;
  speechEnvelope?: number[] | undefined;
  fps?: number | undefined;
}

/**
 * Format media file path as a web-accessible staticFile URL
 */
function resolveMediaSrc(rawSrc: string): string {
  if (!rawSrc) return "";
  if (rawSrc.startsWith("http://") || rawSrc.startsWith("https://")) {
    return rawSrc;
  }
  let relPath = rawSrc.replace(/\\/g, "/");
  if (relPath.includes("/public/")) {
    relPath = relPath.split("/public/")[1] || relPath;
  } else if (relPath.startsWith("public/")) {
    relPath = relPath.slice("public/".length);
  } else if (relPath.includes("create_test/")) {
    relPath = relPath.split("create_test/")[1] || relPath;
  }
  relPath = relPath.replace(/^\/+/, "");
  return staticFile(relPath);
}

/**
 * Single Scene Item Renderer
 */
const SingleScene: React.FC<{
  scene: SceneItem;
  fromFrame: number;
  durationInFrames: number;
  styleDna: StyleDna;
  speechEnvelope?: number[] | undefined;
}> = ({ scene, fromFrame, durationInFrames, styleDna, speechEnvelope }) => {
  const frame = useCurrentFrame();
  const globalFrame = fromFrame + frame;

  // Ken Burns subtle zoom-in animation
  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.08], {
    extrapolateRight: "clamp",
  });

  const visualPath = scene.filePath || scene.text;
  const mouthOpenPath = scene.mouthOpenFilePath;
  const isVideo = visualPath.endsWith(".mp4") || visualPath.endsWith(".webm");
  const isImage =
    visualPath.endsWith(".jpg") ||
    visualPath.endsWith(".jpeg") ||
    visualPath.endsWith(".png") ||
    visualPath.endsWith(".svg");

  if (scene.visualType === "kinetic-svg" || (!isVideo && !isImage)) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: styleDna.colorPalette.background || "#090B10",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <MotionGraphics
          sceneId={scene.id}
          title={scene.text}
          badgeText={scene.type.toUpperCase()}
          primaryColor={styleDna.colorPalette.primary}
          accentColor={styleDna.colorPalette.accent}
          durationInFrames={durationInFrames}
        />
      </div>
    );
  }

  // Format src for local file or static URL
  const src = resolveMediaSrc(visualPath);
  const openSrc = mouthOpenPath ? resolveMediaSrc(mouthOpenPath) : "";

  // Audio-driven lip-sync: smooth 3-frame average so mouth opens/closes naturally
  // without shaking or vibrating the camera frame.
  const ePrev = speechEnvelope?.[Math.max(0, globalFrame - 1)] ?? 0;
  const eCurr = speechEnvelope?.[globalFrame] ?? 0;
  const eNext = speechEnvelope?.[globalFrame + 1] ?? eCurr;
  const smoothedEnergy = (ePrev + eCurr * 2 + eNext) / 4;

  const mouthOpenOpacity = openSrc
    ? interpolate(smoothedEnergy, [0.08, 0.34], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Very gentle, steady Ken Burns drift (no frame shake)
  const steadyScale = interpolate(frame, [0, durationInFrames], [1.0, 1.04], {
    extrapolateRight: "clamp",
  });

  if (scene.visualType === "talking-character" && isImage) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: styleDna.colorPalette.background || "#090B10",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <MotionGraphics
          sceneId={scene.id}
          title={scene.text}
          badgeText={scene.type.toUpperCase()}
          primaryColor={styleDna.colorPalette.primary}
          accentColor={styleDna.colorPalette.accent}
          durationInFrames={durationInFrames}
        />

        {/* Small Mosh amaki PiP avatar in the bottom-right corner */}
        <div
          style={{
            position: "absolute",
            bottom: 95,
            right: 44,
            width: 220,
            height: 220,
            borderRadius: 32,
            overflow: "hidden",
            border: `3.5px solid ${mouthOpenOpacity > 0.3 ? "#38BDF8" : "rgba(255,255,255,0.28)"}`,
            boxShadow: mouthOpenOpacity > 0.3
              ? "0 0 36px rgba(56, 189, 248, 0.55), 0 18px 40px rgba(0, 0, 0, 0.75)"
              : "0 18px 40px rgba(0, 0, 0, 0.75)",
            backgroundColor: "#111827",
            zIndex: 20,
          }}
        >
          <Img
            src={src}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${steadyScale})`,
              transformOrigin: "center center",
            }}
          />
          {openSrc ? (
            <Img
              src={openSrc}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: mouthOpenOpacity,
                transform: `scale(${steadyScale})`,
                transformOrigin: "center center",
              }}
            />
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: styleDna.colorPalette.background || "#000000",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {isVideo ? (
        <Video
          src={src}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
            transformOrigin: "center center",
          }}
          muted
        />
      ) : (
        <>
          <Img
            src={src}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${steadyScale})`,
              transformOrigin: "center center",
            }}
          />
          {openSrc ? (
            <Img
              src={openSrc}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: mouthOpenOpacity,
                transform: `scale(${steadyScale})`,
                transformOrigin: "center center",
              }}
            />
          ) : null}
        </>
      )}

      {/* Subtle Bottom Gradient for Subtitle Legibility */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

export const VideoLayer: React.FC<VideoLayerProps> = ({
  scenes,
  styleDna,
  speechEnvelope,
  fps = 30,
}) => {
  if (!scenes || scenes.length === 0) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#0D0D11",
        }}
      />
    );
  }

  let accumulatedFrames = 0;

  return (
    <div style={{ width: "100%", height: "100%", position: "absolute", top: 0, left: 0 }}>
      {scenes.map((scene, idx) => {
        const shotDurationSec = scene.durationSec || styleDna.pacing.averageShotDurationSec || 2.5;
        const durationInFrames = Math.max(15, Math.round(shotDurationSec * fps));
        const fromFrame = accumulatedFrames;
        accumulatedFrames += durationInFrames;

        return (
          <Sequence
            key={`scene-${scene.id}-${idx}`}
            from={fromFrame}
            durationInFrames={durationInFrames}
          >
            <SingleScene
              scene={scene}
              fromFrame={fromFrame}
              durationInFrames={durationInFrames}
              styleDna={styleDna}
              speechEnvelope={speechEnvelope}
            />
          </Sequence>
        );
      })}
    </div>
  );
};
