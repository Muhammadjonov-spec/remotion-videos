import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import type { SceneSlot } from "./MinimalLine16Scenes";

interface MinimalV3AudioLayerProps {
  scenes: SceneSlot[];
  audioSrc?: string | undefined;
}

export const MinimalV3AudioLayer: React.FC<MinimalV3AudioLayerProps> = ({
  scenes,
  audioSrc = "minimal-line-v3/voiceover_mix.wav",
}) => {
  // Subtle SFX cues timed 2 frames before major hits/cuts
  const sfxEvents: Array<{ frame: number; src: string; vol: number }> = [];

  for (const sc of scenes) {
    if (sc.index === 1) {
      sfxEvents.push({ frame: 1, src: "minimal-line/sfx/dot-pop.wav", vol: 0.42 });
    } else if (sc.index === 10 || sc.index === 12) {
      sfxEvents.push({ frame: Math.max(0, sc.startFrame - 2), src: "minimal-line/sfx/turn-chime.wav", vol: 0.36 });
    } else if (sc.index === 8 && sc.id.startsWith("s08")) {
      for (let i = 0; i < 6; i++) {
        sfxEvents.push({ frame: sc.startFrame + i * 3, src: "minimal-line/sfx/tick.wav", vol: 0.18 });
      }
    } else if (sc.index === 11 && sc.id.startsWith("s11")) {
      for (let f = 4; f < sc.durationFrames - 8; f += 10) {
        sfxEvents.push({ frame: sc.startFrame + f, src: "minimal-line/sfx/tick.wav", vol: 0.16 });
      }
    } else if (sc.index === 2 || sc.index === 5 || sc.index === 7 || sc.index === 13 || sc.index === 16) {
      sfxEvents.push({ frame: Math.max(0, sc.startFrame - 2), src: "minimal-line/sfx/paper-whoosh.wav", vol: 0.28 });
    } else {
      sfxEvents.push({ frame: Math.max(0, sc.startFrame - 2), src: "minimal-line/sfx/dot-pop.wav", vol: 0.22 });
    }
  }

  return (
    <>
      <Audio src={staticFile(audioSrc)} volume={1.0} />
      {sfxEvents.map((ev, idx) => (
        <Sequence key={idx} from={ev.frame} durationInFrames={25}>
          <Audio src={staticFile(ev.src)} volume={ev.vol} />
        </Sequence>
      ))}
    </>
  );
};
