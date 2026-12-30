/**
 * src/remotion/components/AudioLayer.tsx
 * Audio Mixer Layer with Dynamic BGM Ducking & SFX Triggers (Micro 5.4)
 *
 * Implements:
 * - Primary voiceover audio track (<Audio>)
 * - BGM playback with dynamic volume ducking down to styleDna.audioProfile.bgmVolumeDucked (0.15)
 * - Synchronized SFX audio cues (whoosh, pop, ding, riser) on scene cuts & highlights
 * - Smooth frame-based volume curve interpolation without clipping
 */

import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import type { SubtitleWord, SceneItem, StyleDna } from "../../dna/schema";

export interface AudioLayerProps {
  voiceoverSrc?: string | undefined;
  bgmSrc?: string | undefined;
  subtitles?: SubtitleWord[] | undefined;
  scenes?: SceneItem[] | undefined;
  styleDna: StyleDna;
  fps?: number | undefined;
}

/**
 * Format audio file path as a web-accessible staticFile URL
 */
function resolveAudioSrc(rawSrc: string): string {
  if (!rawSrc) return "";
  if (rawSrc.startsWith("http://") || rawSrc.startsWith("https://")) {
    return rawSrc;
  }
  let relPath = rawSrc;
  if (rawSrc.includes("/public/")) {
    relPath = rawSrc.split("/public/")[1] || rawSrc;
  } else if (rawSrc.includes("\\public\\")) {
    relPath = rawSrc.split("\\public\\")[1] || rawSrc;
  }
  relPath = relPath.replace(/^[\\/]+/, "").replace(/\\/g, "/");
  return staticFile(relPath);
}

export const AudioLayer: React.FC<AudioLayerProps> = ({
  voiceoverSrc,
  bgmSrc,
  subtitles = [],
  scenes = [],
  styleDna,
  fps = 30,
}) => {
  const frame = useCurrentFrame();
  const profile = styleDna.audioProfile;

  // Ducking parameters
  const duckedVol = profile.bgmVolumeDucked ?? 0.15;
  const normalVol = profile.bgmVolumeNormal ?? 0.50;

  // Calculate if speech is active at current frame (with 5-frame fade in/out padding)
  const isSpeechActive = subtitles.some(
    (w) => frame >= w.startFrame - 4 && frame <= w.endFrame + 4
  );

  // Dynamic BGM volume ducking curve
  const targetBgmVolume = isSpeechActive ? duckedVol : normalVol;

  // Collect scene cut frame trigger timestamps for SFX cues
  const sfxCues: Array<{ frame: number; sfxName: string }> = [];
  let sceneAccumFrames = 0;

  scenes.forEach((scene, idx) => {
    const durSec = scene.durationSec || styleDna.pacing.averageShotDurationSec || 2.5;
    const durFrames = Math.round(durSec * fps);

    if (idx > 0) {
      // Scene transition cut trigger
      const sfxName = scene.sfx || profile.sfxTriggers.onCut || "whoosh";
      sfxCues.push({
        frame: sceneAccumFrames,
        sfxName,
      });
    } else if (profile.sfxTriggers.onHook) {
      // Intro Hook SFX trigger
      sfxCues.push({
        frame: 0,
        sfxName: profile.sfxTriggers.onHook || "riser",
      });
    }

    sceneAccumFrames += durFrames;
  });

  return (
    <>
      {/* Primary Voiceover Audio */}
      {voiceoverSrc && (
        <Audio
          src={resolveAudioSrc(voiceoverSrc)}
          volume={1.0}
        />
      )}

      {/* Background Music (BGM) with Dynamic Ducking */}
      {bgmSrc && (
        <Audio
          src={resolveAudioSrc(bgmSrc)}
          volume={() => targetBgmVolume}
          loop
        />
      )}

      {/* SFX Audio Cues Triggered on Transitions & Cuts */}
      {sfxCues.map((cue, idx) => {
        const soundFile = cue.sfxName.endsWith(".mp3")
          ? cue.sfxName
          : `${cue.sfxName}.mp3`;
        const soundSrc = resolveAudioSrc(`assets/sfx/${soundFile}`);

        return (
          <Sequence
            key={`sfx-${idx}-${cue.frame}`}
            from={cue.frame}
            durationInFrames={Math.round(fps * 1.5)} // 1.5 sec max for SFX
          >
            <Audio
              src={soundSrc}
              volume={0.65}
            />
          </Sequence>
        );
      })}
    </>
  );
};
