import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { StylePreset } from "../../dna/style-registry";
import { MINIMAL_THEME } from "../../minimal-line/theme";
import { sanitizeUzbek, type WordTiming } from "../../minimal-line/components/Primitives";

export function getSpringConfig(preset: StylePreset) {
  if (preset.motion.preset === "snappy") return { damping: 14, stiffness: 210, mass: 0.55 };
  if (preset.motion.preset === "bouncy") return { damping: 11, stiffness: 175, mass: 0.7 };
  return { damping: 22, stiffness: 95, mass: 1.0 };
}

/**
 * Layer 1: Style-driven procedural backdrop supporting all 10 animation styles.
 */
export const StyledBackdrop: React.FC<{ style: StylePreset; cameraPanX?: number | undefined }> = ({
  style,
  cameraPanX = 0,
}) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame / 90) * 18;
  const driftY = Math.cos(frame / 110) * 14;
  const panOffset = -cameraPanX * 0.25;
  const pat = style.backdropPattern;

  return (
    <AbsoluteFill style={{ backgroundColor: style.colors.bg, overflow: "hidden" }}>
      {/* Ambient radial depth */}
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          top: pat === "spotlight" || pat === "spotlight-grid" ? -320 + driftY : -240 + driftY,
          left: pat === "spotlight" || pat === "spotlight-grid" ? -10 + driftX : undefined,
          right: pat === "spotlight" || pat === "spotlight-grid" ? undefined : -260 + driftX,
          filter: "blur(95px)",
          background:
            style.themeMode === "dark"
              ? `radial-gradient(circle, ${style.colors.heroSoft} 0%, ${style.colors.bgAlt} 45%, transparent 72%)`
              : `radial-gradient(circle, ${style.colors.bgAlt} 0%, transparent 70%)`,
        }}
      />

      {/* Pattern Overlay */}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <defs>
          <pattern id="patDots" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform={`translate(${panOffset % 44}, 0)`}>
            <circle cx="22" cy="22" r="1.8" fill={style.colors.faint} />
          </pattern>
          <pattern id="patHalftone" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform={`translate(${panOffset % 28}, 0)`}>
            <circle cx="14" cy="14" r="3.1" fill={style.colors.faint} />
          </pattern>
          <pattern id="patGrid" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform={`translate(${panOffset % 60}, 0)`}>
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke={style.colors.faint} strokeWidth="1.5" />
          </pattern>
          <pattern id="patBrick" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform={`translate(${panOffset % 64}, 0)`}>
            <circle cx="32" cy="32" r="14" fill="none" stroke={style.colors.faint} strokeWidth="2.5" />
          </pattern>
          <pattern id="patIso" width="80" height="46" patternUnits="userSpaceOnUse" patternTransform={`translate(${panOffset % 80}, 0)`}>
            <path d="M0 23 L40 0 L80 23 L40 46 Z" fill="none" stroke={style.colors.faint} strokeWidth="1.2" />
          </pattern>
          <pattern id="patScan" width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="2" fill={style.colors.faint} />
          </pattern>
        </defs>

        {pat === "dots" && <rect width="1080" height="1920" fill="url(#patDots)" opacity={0.9} />}
        {pat === "halftone" && <rect width="1080" height="1920" fill="url(#patHalftone)" opacity={0.75} />}
        {(pat === "spotlight-grid" || pat === "wireframe") && (
          <rect width="1080" height="1920" fill="url(#patGrid)" opacity={0.85} />
        )}
        {pat === "brick-studs" && <rect width="1080" height="1920" fill="url(#patBrick)" opacity={0.65} />}
        {pat === "isometric" && <rect width="1080" height="1920" fill="url(#patIso)" opacity={0.7} />}
        {pat === "scanlines" && <rect width="1080" height="1920" fill="url(#patScan)" opacity={0.6} />}
        {pat === "chalk-dust" && <rect width="1080" height="1920" fill="url(#patDots)" opacity={0.35} />}

        {/* PS2-style HUD corner reticles */}
        {pat === "wireframe" && (
          <g stroke={style.colors.hero} strokeWidth="3" fill="none" opacity={0.55}>
            <path d="M56,140 L56,96 L100,96" />
            <path d="M1024,140 L1024,96 L980,96" />
            <path d="M56,1780 L56,1824 L100,1824" />
            <path d="M1024,1780 L1024,1824 L980,1824" />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

export const StyledGradeAndGrain: React.FC<{ style: StylePreset }> = ({ style }) => {
  const frame = useCurrentFrame();
  const isDark = style.themeMode === "dark";
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.45'/%3E%3C/svg%3E")`;

  return (
    <>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <AbsoluteFill
          style={{
            backgroundColor: style.colors.hero,
            mixBlendMode: "soft-light",
            opacity: isDark ? 0.14 : 0.06,
          }}
        />
        <AbsoluteFill
          style={{
            background: isDark
              ? "linear-gradient(180deg, rgba(0,0,0,0.22), transparent 26%, transparent 74%, rgba(0,0,0,0.35))"
              : "linear-gradient(180deg, rgba(20,20,19,0.03), transparent 22%, transparent 78%, rgba(20,20,19,0.05))",
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          backgroundImage: noise,
          backgroundSize: "220px",
          backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`,
          opacity: style.backdropPattern === "chalk-dust" ? 0.075 : 0.045,
          mixBlendMode: isDark ? "overlay" : "multiply",
        }}
      />
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: isDark
            ? "radial-gradient(ellipse at center, transparent 54%, rgba(0,0,0,0.45) 100%)"
            : "radial-gradient(ellipse at center, transparent 60%, rgba(20,20,19,0.12) 100%)",
        }}
      />
    </>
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

export const StyledCaptions: React.FC<{ words: WordTiming[]; style: StylePreset }> = ({
  words,
  style,
}) => {
  const frame = useCurrentFrame();
  if (!words || words.length === 0) return null;

  const chunks = groupCaptions(words, 5);
  const active = chunks.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;

  const enterOp = interpolate(frame, [active.startFrame, active.startFrame + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MINIMAL_THEME.ease.out,
  });
  const enterY = interpolate(frame, [active.startFrame, active.startFrame + 4], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MINIMAL_THEME.ease.out,
  });

  const isDark = style.themeMode === "dark";
  const boxBg = isDark ? style.colors.surface : "rgba(255, 255, 255, 0.90)";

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
          opacity: enterOp,
          transform: `translateY(${enterY}px)`,
          backgroundColor: style.id === "08-minimal-line" ? "rgba(247, 244, 238, 0.92)" : boxBg,
          border: `${style.stroke.borderWidth}px solid ${style.stroke.hardShadow ? style.colors.ink : style.colors.faint}`,
          borderRadius: Math.min(20, style.stroke.cardRadius),
          padding: "16px 26px",
          boxShadow: style.stroke.hardShadow
            ? `6px 6px 0px ${style.colors.ink}`
            : "0 12px 30px rgba(0, 0, 0, 0.14)",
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
                color: isSpoken ? style.colors.ink : style.colors.muted,
                borderBottom: isCurrent
                  ? `3px solid ${style.colors.ink}`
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

export const StyledWordHeadline: React.FC<{
  text: string;
  style: StylePreset;
  highlightWord?: string | undefined;
  highlightInHero?: boolean | undefined;
  fontSize?: number | undefined;
  delay?: number | undefined;
  immediate?: boolean | undefined;
}> = ({
  text,
  style,
  highlightWord,
  highlightInHero = true,
  fontSize = 68,
  delay = 0,
  immediate = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = sanitizeUzbek(text).split(" ");
  const spCfg = getSpringConfig(style);

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: 16,
        rowGap: 8,
        fontFamily: MINIMAL_THEME.fonts.display,
        fontSize,
        lineHeight: 1.08,
        letterSpacing: "-0.025em",
        color: style.colors.ink,
      }}
    >
      {words.map((word, i) => {
        const start = delay + i * style.motion.staggerFrames;
        const rawP = frame >= start ? spring({ frame: frame - start, fps, config: spCfg }) : 0;
        // Never leave frame 0 blank on the opening scene; settle from 0.90 -> 1.0 cleanly.
        const p = immediate ? 0.90 + 0.10 * rawP : rawP;
        const isHi =
          highlightWord &&
          word.toLowerCase().replace(/[.,!?—:]/g, "") === highlightWord.toLowerCase();

        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              color: isHi && highlightInHero ? style.colors.hero : undefined,
              fontStyle: isHi ? "italic" : undefined,
              fontFamily: isHi ? MINIMAL_THEME.fonts.serif : undefined,
              textShadow:
                isHi && highlightInHero && style.stroke.glowBlur > 0
                  ? `0 0 ${style.stroke.glowBlur * 2}px ${style.colors.heroSoft}`
                  : undefined,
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

/**
 * Persistent Top Topic & Account Bar rendered inside the 9:16 safe area.
 */
export const StyledTopHeader: React.FC<{
  style: StylePreset;
  topicTitle?: string | undefined;
  accountHandle?: string | undefined;
}> = ({ style, topicTitle, accountHandle = "@creator" }) => {
  const hasTopic = Boolean(topicTitle && topicTitle.trim().length > 0);
  const pillBg =
    style.themeMode === "dark"
      ? style.colors.surface
      : style.id === "08-minimal-line"
      ? "rgba(247, 244, 238, 0.92)"
      : "rgba(255, 255, 255, 0.92)";

  return (
    <div
      style={{
        position: "absolute",
        top: 112,
        left: 68,
        right: 68,
        display: "flex",
        alignItems: "center",
        justifyContent: hasTopic ? "space-between" : "flex-end",
        gap: 16,
        pointerEvents: "none",
        zIndex: 25,
      }}
    >
      {hasTopic && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 22px",
            borderRadius: style.stroke.hardShadow ? Math.min(14, style.stroke.cardRadius) : 999,
            backgroundColor: pillBg,
            border: `2px solid ${style.stroke.hardShadow ? style.colors.ink : style.colors.faint}`,
            boxShadow: style.stroke.hardShadow ? `4px 4px 0px ${style.colors.ink}` : undefined,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: style.colors.hero,
              display: "inline-block",
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: MINIMAL_THEME.fonts.display,
              fontSize: 22,
              letterSpacing: "0.04em",
              color: style.colors.ink,
              textTransform: "uppercase",
            }}
          >
            {sanitizeUzbek(topicTitle || "")}
          </span>
        </div>
      )}
      {accountHandle && (
        <div
          style={{
            padding: "10px 20px",
            borderRadius: style.stroke.hardShadow ? Math.min(14, style.stroke.cardRadius) : 999,
            backgroundColor: pillBg,
            border: `2px solid ${style.stroke.hardShadow ? style.colors.ink : style.colors.faint}`,
            fontFamily: MINIMAL_THEME.fonts.body,
            fontSize: 22,
            fontWeight: 700,
            color: style.colors.muted,
          }}
        >
          {sanitizeUzbek(accountHandle)}
        </div>
      )}
    </div>
  );
};
