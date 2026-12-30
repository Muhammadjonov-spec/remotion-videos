import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MINIMAL_THEME } from "../theme";

export interface WordTiming {
  word: string;
  startMs: number;
  endMs: number;
  startFrame: number;
  endFrame: number;
  beatId?: string | undefined;
}

export interface BeatTiming {
  id: string;
  text: string;
  startMs: number;
  speechEndMs: number;
  endMs: number;
  startFrame: number;
  endFrame: number;
}

export interface TimelineData {
  fps: number;
  totalMs: number;
  totalSec: number;
  totalFrames: number;
  beats: BeatTiming[];
  words: WordTiming[];
}

export function sanitizeUzbek(text: string): string {
  return text
    .replace(/o['`ʻʼ]/g, "o‘")
    .replace(/g['`ʻʼ]/g, "g‘")
    .replace(/O['`ʻʼ]/g, "O‘")
    .replace(/G['`ʻʼ]/g, "G‘")
    .trim();
}

/**
 * Ensures local fonts (Montserrat-Black & Inter-Bold) are loaded before Remotion renders frames.
 */
export const MinimalFontLoader: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = useState(() => delayRender("Loading minimal-line fonts"));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loadFonts = async () => {
      try {
        const mont = new FontFace(
          "MinimalMontserrat",
          `url(${staticFile("assets/fonts/Montserrat-Black.ttf")})`
        );
        const inter = new FontFace(
          "MinimalInter",
          `url(${staticFile("assets/fonts/Inter-Bold.ttf")})`
        );
        const [loadedMont, loadedInter] = await Promise.all([mont.load(), inter.load()]);
        document.fonts.add(loadedMont);
        document.fonts.add(loadedInter);
        await document.fonts.ready;
      } catch (err) {
        console.warn("[MinimalFontLoader] Font load fallback:", err);
      } finally {
        if (!cancelled) {
          setReady(true);
          continueRender(handle);
        }
      }
    };
    loadFonts();
    return () => {
      cancelled = true;
    };
  }, [handle]);

  if (!ready) return null;
  return <>{children}</>;
};

/**
 * Layer 1: Warm dotted paper canvas with subtle ambient warmth drift (never flat solid).
 */
export const DottedPaperBg: React.FC<{ cameraPanX?: number }> = ({ cameraPanX = 0 }) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame / 90) * 18;
  const driftY = Math.cos(frame / 110) * 14;
  const dotOffsetX = -cameraPanX * 0.25;

  return (
    <AbsoluteFill style={{ backgroundColor: MINIMAL_THEME.colors.bg, overflow: "hidden" }}>
      {/* Soft warm radial depth */}
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          top: -260 + driftY,
          right: -280 + driftX,
          filter: "blur(90px)",
          background: `radial-gradient(circle, ${MINIMAL_THEME.colors.bgWarm} 0%, transparent 68%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 960,
          height: 960,
          borderRadius: "50%",
          bottom: -240 - driftY,
          left: -260 - driftX,
          filter: "blur(90px)",
          background: `radial-gradient(circle, ${MINIMAL_THEME.colors.bgWarm} 0%, transparent 70%)`,
        }}
      />

      {/* Subtle dotted architectural grid */}
      <svg
        width="1080"
        height="1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <pattern
            id="minimalDotPaper"
            width="44"
            height="44"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${dotOffsetX % 44}, 0)`}
          >
            <circle cx="22" cy="22" r="1.7" fill={MINIMAL_THEME.colors.faint} />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#minimalDotPaper)" opacity={0.85} />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Layer 4: Subtle warm paper color grade unifying elements above content.
 */
export const PaperGrade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        backgroundColor: "#EFE6D5",
        mixBlendMode: "multiply",
        opacity: 0.08,
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(20,20,19,0.03) 0%, transparent 22%, transparent 78%, rgba(20,20,19,0.05) 100%)",
      }}
    />
  </AbsoluteFill>
);

/**
 * Layer 5a: Procedural SVG paper grain (zero external assets).
 */
export const PaperGrain: React.FC = () => {
  const frame = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.45'/%3E%3C/svg%3E")`;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundImage: noise,
        backgroundSize: "220px",
        backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`,
        opacity: 0.045,
        mixBlendMode: "multiply",
      }}
    />
  );
};

/**
 * Layer 5b: Topmost soft vignette framing the vertical 9:16 canvas.
 */
export const PaperVignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse at center, transparent 60%, rgba(20,20,19,0.11) 100%)",
    }}
  />
);

/**
 * Multi-property entrance (opacity + translateY + scale) with optional fast exit.
 */
export const LineEntrance: React.FC<{
  delay?: number;
  exitAt?: number;
  yFrom?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, exitAt, yFrom = 32, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: MINIMAL_THEME.spring.smooth,
  });

  const isStarted = frame >= delay;
  const enterOpacity = isStarted ? enter : 0;
  const enterY = interpolate(enter, [0, 1], [yFrom, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const enterScale = interpolate(enter, [0, 1], [0.95, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  let exitOpacity = 1;
  let exitY = 0;
  if (exitAt !== undefined) {
    exitOpacity = interpolate(frame, [exitAt - 10, exitAt], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MINIMAL_THEME.ease.in,
    });
    exitY = interpolate(frame, [exitAt - 10, exitAt], [0, -28], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MINIMAL_THEME.ease.in,
    });
  }

  return (
    <div
      style={{
        opacity: enterOpacity * exitOpacity,
        transform: `translateY(${enterY + exitY}px) scale(${enterScale})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Word-by-word staggered headline reveal with px gap (never em).
 */
export const WordReveal: React.FC<{
  text: string;
  delay?: number;
  staggerFrames?: number;
  highlightWord?: string;
  highlightColor?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  delay = 0,
  staggerFrames = 3,
  highlightWord,
  highlightColor = MINIMAL_THEME.colors.hero,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = sanitizeUzbek(text).split(" ");

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: 18,
        rowGap: 8,
        ...style,
      }}
    >
      {words.map((word, i) => {
        const local = Math.max(0, frame - delay - i * staggerFrames);
        const started = frame >= delay + i * staggerFrames;
        const p = started
          ? spring({ frame: local, fps, config: MINIMAL_THEME.spring.snappy })
          : 0;
        const isHighlighted =
          highlightWord &&
          word.toLowerCase().replace(/[.,!?—:]/g, "") === highlightWord.toLowerCase();

        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              color: isHighlighted ? highlightColor : undefined,
              fontStyle: isHighlighted ? "italic" : undefined,
              fontFamily: isHighlighted ? MINIMAL_THEME.fonts.serif : undefined,
              transform: `translateY(${interpolate(p, [0, 1], [24, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}px) scale(${interpolate(p, [0, 1], [0.94, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })})`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

interface CaptionChunk {
  words: WordTiming[];
  startFrame: number;
  endFrame: number;
}

function groupCaptions(words: WordTiming[], maxWords = 5): CaptionChunk[] {
  const raw: WordTiming[][] = [];
  let buf: WordTiming[] = [];
  for (const w of words) {
    buf.push(w);
    const endsPhrase = /[.!?,;:—]$/.test(w.word);
    const charLen = buf.reduce((acc, item) => acc + item.word.length + 1, 0);
    if (buf.length >= maxWords || charLen >= 34 || (endsPhrase && buf.length >= 2)) {
      raw.push(buf);
      buf = [];
    }
  }
  if (buf.length > 0) raw.push(buf);

  return raw.map((chunkWords, idx) => {
    const startFrame = chunkWords[0]?.startFrame ?? 0;
    const rawEnd = chunkWords[chunkWords.length - 1]?.endFrame ?? startFrame + 15;
    const nextStart = raw[idx + 1]?.[0]?.startFrame;
    const maxEnd = nextStart !== undefined ? Math.max(startFrame + 1, nextStart - 1) : rawEnd + 10;
    return {
      words: chunkWords,
      startFrame,
      endFrame: Math.min(rawEnd + 6, maxEnd),
    };
  });
}

/**
 * Clean 1-2 line editorial caption bar in safe zone.
 * Uses crisp ink emphasis (never stealing the single #E14B32 hero color).
 */
export const MinimalCaptions: React.FC<{ words: WordTiming[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  if (!words || words.length === 0) return null;

  const chunks = groupCaptions(words, 5);
  const active = chunks.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;

  const enterOpacity = interpolate(frame, [active.startFrame, active.startFrame + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MINIMAL_THEME.ease.out,
  });
  const enterY = interpolate(frame, [active.startFrame, active.startFrame + 4], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MINIMAL_THEME.ease.out,
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 240,
        left: 72,
        right: 72,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 25,
      }}
    >
      <div
        style={{
          opacity: enterOpacity,
          transform: `translateY(${enterY}px)`,
          backgroundColor: "rgba(247, 244, 238, 0.90)",
          border: `1.5px solid ${MINIMAL_THEME.colors.faint}`,
          borderRadius: 18,
          padding: "16px 26px",
          boxShadow: "0 12px 30px rgba(20, 20, 19, 0.06)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 10,
          rowGap: 6,
          maxWidth: 880,
        }}
      >
        {active.words.map((w, i) => {
          const isSpoken = frame >= w.startFrame;
          const isCurrent = frame >= w.startFrame && frame <= w.endFrame + 2;
          return (
            <span
              key={i}
              style={{
                fontFamily: MINIMAL_THEME.fonts.body,
                fontSize: 34,
                fontWeight: isCurrent ? 800 : 600,
                lineHeight: 1.25,
                color: isSpoken ? MINIMAL_THEME.colors.ink : MINIMAL_THEME.colors.muted,
                borderBottom: isCurrent
                  ? `3px solid ${MINIMAL_THEME.colors.ink}`
                  : "3px solid transparent",
                paddingBottom: 2,
              }}
            >
              {sanitizeUzbek(w.word)}
            </span>
          );
        })}
      </div>
    </div>
  );
};
