import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import type { BeatTiming, WordTiming } from "./Primitives";

interface MinimalAudioLayerProps {
  beats: BeatTiming[];
  words: WordTiming[];
  audioSrc?: string | undefined;
}

export const MinimalAudioLayer: React.FC<MinimalAudioLayerProps> = ({
  beats,
  words,
  audioSrc = "minimal-line/voiceover.wav",
}) => {
  const frame = useCurrentFrame();

  // Duck BGM cleanly under voiceover (VO sits 10-15dB above bed)
  const isSpeaking = words.some(
    (w) => frame >= w.startFrame - 4 && frame <= w.endFrame + 5
  );
  const bgmVolume = isSpeaking ? 0.11 : 0.24;

  const bHook = beats.find((b) => b.id === "hook");
  const bTrap = beats.find((b) => b.id === "trap");
  const bMech = beats.find((b) => b.id === "mechanism");
  const bTurn = beats.find((b) => b.id === "turning");
  const bPayoff = beats.find((b) => b.id === "payoff");
  const bCta = beats.find((b) => b.id === "cta");

  // Deterministic SFX cues timed 2 frames before visual hits (early feels synced)
  const sfxEvents: Array<{ frame: number; src: string; vol: number }> = [];

  if (bHook) {
    sfxEvents.push({ frame: 1, src: "minimal-line/sfx/dot-pop.wav", vol: 0.45 });
  }
  if (bTrap) {
    sfxEvents.push({ frame: Math.max(0, bTrap.startFrame - 2), src: "minimal-line/sfx/paper-whoosh.wav", vol: 0.35 });
    sfxEvents.push({ frame: bTrap.startFrame + 83, src: "minimal-line/sfx/dot-pop.wav", vol: 0.38 });
  }
  if (bMech) {
    sfxEvents.push({ frame: Math.max(0, bMech.startFrame - 2), src: "minimal-line/sfx/paper-whoosh.wav", vol: 0.35 });
    // Subtle staggered ticks as compounding bars rise
    for (let i = 0; i < 7; i++) {
      sfxEvents.push({
        frame: bMech.startFrame + 14 + i * 14,
        src: "minimal-line/sfx/tick.wav",
        vol: i === 6 ? 0.38 : 0.22,
      });
    }
  }
  if (bTurn) {
    sfxEvents.push({ frame: Math.max(0, bTurn.startFrame - 2), src: "minimal-line/sfx/paper-whoosh.wav", vol: 0.35 });
    // Hero turning point chime
    sfxEvents.push({ frame: bTurn.startFrame + 54, src: "minimal-line/sfx/turn-chime.wav", vol: 0.42 });
  }
  if (bPayoff) {
    sfxEvents.push({ frame: Math.max(0, bPayoff.startFrame - 2), src: "minimal-line/sfx/paper-whoosh.wav", vol: 0.36 });
    // Soft counter ticks during 1.00x -> 37.78x climb
    for (let f = 14; f <= 114; f += 12) {
      sfxEvents.push({
        frame: bPayoff.startFrame + f,
        src: "minimal-line/sfx/tick.wav",
        vol: 0.16,
      });
    }
    sfxEvents.push({ frame: bPayoff.startFrame + 122, src: "minimal-line/sfx/turn-chime.wav", vol: 0.34 });
  }
  if (bCta) {
    sfxEvents.push({ frame: Math.max(0, bCta.startFrame - 2), src: "minimal-line/sfx/paper-whoosh.wav", vol: 0.3 });
    sfxEvents.push({ frame: bCta.startFrame + 58, src: "minimal-line/sfx/dot-pop.wav", vol: 0.35 });
  }

  return (
    <>
      <Audio src={staticFile(audioSrc)} volume={1.0} />
      <Audio src={staticFile("assets/bgm/lofi-chill.mp3")} volume={bgmVolume} loop />
      {sfxEvents.map((ev, idx) => (
        <Sequence key={idx} from={ev.frame} durationInFrames={30}>
          <Audio src={staticFile(ev.src)} volume={ev.vol} />
        </Sequence>
      ))}
    </>
  );
};
