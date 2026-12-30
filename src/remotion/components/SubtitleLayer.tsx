/**
 * src/remotion/components/SubtitleLayer.tsx
 * Dynamic Karaoke Synchronized Subtitle Layer (Micro 5.2)
 *
 * Implements:
 * - Frame-accurate word-level karaoke pop-in with scale(1.2) active scaling
 * - Active word highlightColor from Style DNA
 * - High-contrast stroke text-shadow
 * - Uzbek UTF-8 Latin diacritic sanitization (o‘, g‘, sh, ch, O‘, G‘)
 * - Word grouping based on wordsPerLine
 * - Pure Remotion frame math
 */

import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import type { SubtitleWord, StyleDna } from "../../dna/schema";

export interface SubtitleLayerProps {
  subtitles: SubtitleWord[];
  styleDna: StyleDna;
}

/**
 * Sanitize Uzbek Latin diacritics to ensure clean UTF-8 rendering
 */
export function sanitizeUzbekText(text: string): string {
  return text
    .replace(/&quot;|quot;/gi, '"')
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/o['`ʻʼ]/g, "o‘")
    .replace(/g['`ʻʼ]/g, "g‘")
    .replace(/O['`ʻʼ]/g, "O‘")
    .replace(/G['`ʻʼ]/g, "G‘")
    .trim();
}

interface SubtitleChunk {
  words: SubtitleWord[];
  startFrame: number;
  endFrame: number;
}

/**
 * Group subtitle words into readable 1-3 word phrases with strictly
 * non-overlapping frame ranges so words never flash too fast or collide.
 */
function buildSubtitleChunks(subtitles: SubtitleWord[], maxWordsPerLine: number): SubtitleChunk[] {
  const rawChunks: SubtitleWord[][] = [];
  let current: SubtitleWord[] = [];

  for (const w of subtitles) {
    current.push(w);
    const endsSentence = /[.!?,;:]$/.test(w.word);
    if (current.length >= maxWordsPerLine || (endsSentence && current.length >= 2)) {
      rawChunks.push(current);
      current = [];
    }
  }
  if (current.length > 0) {
    rawChunks.push(current);
  }

  return rawChunks.map((words, idx) => {
    const startFrame = words[0]?.startFrame ?? 0;
    const rawEnd = words[words.length - 1]?.endFrame ?? startFrame + 10;
    const nextStart = rawChunks[idx + 1]?.[0]?.startFrame;
    // Hold briefly after last word for readability, but NEVER overlap next chunk
    const maxAllowedEnd = nextStart !== undefined ? Math.max(startFrame + 1, nextStart - 1) : rawEnd + 12;
    const endFrame = Math.min(rawEnd + 6, maxAllowedEnd);
    return { words, startFrame, endFrame };
  });
}

export const SubtitleLayer: React.FC<SubtitleLayerProps> = ({
  subtitles,
  styleDna,
}) => {
  const frame = useCurrentFrame();
  const typo = styleDna.typography;
  const wordsPerLine = Math.min(3, Math.max(1, typo.wordsPerLine || 3));

  if (!subtitles || subtitles.length === 0) {
    return null;
  }

  const chunks = buildSubtitleChunks(subtitles, wordsPerLine);
  const activeChunk = chunks.find(
    (chunk) => frame >= chunk.startFrame && frame <= chunk.endFrame
  );

  if (!activeChunk) {
    return null;
  }

  const popScale = interpolate(
    frame,
    [activeChunk.startFrame, activeChunk.startFrame + 3],
    [0.92, 1.0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.back(1.4)),
    }
  );

  const phraseText = activeChunk.words
    .map((w) => sanitizeUzbekText(w.word))
    .filter(Boolean)
    .join(" ");

  return (
    <div
      style={{
        position: "absolute",
        bottom: 120,
        left: 48,
        right: 295,
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",
        zIndex: 50,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(15, 23, 42, 0.90)",
          borderRadius: 22,
          padding: "18px 28px",
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.65)",
          border: "2px solid rgba(255, 255, 255, 0.14)",
          transform: `scale(${popScale})`,
          transformOrigin: "left center",
          textAlign: "left",
        }}
      >
        <span
          style={{
            fontFamily: typo.fontFamily || "Montserrat-Black, Inter-Bold, sans-serif",
            fontSize: "48px",
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.25,
            letterSpacing: "0.2px",
            textShadow: "0 2px 6px rgba(0, 0, 0, 0.45)",
          }}
        >
          {activeChunk.words.map((w, idx) => {
            const isActive = frame >= w.startFrame && frame <= w.endFrame;
            const clean = sanitizeUzbekText(w.word);
            return (
              <span
                key={idx}
                style={{
                  color: isActive ? "#090B10" : "#F8FAFC",
                  backgroundColor: isActive ? "#FACC15" : "transparent",
                  borderRadius: isActive ? 10 : 0,
                  padding: isActive ? "2px 10px" : "0 2px",
                  marginRight: 8,
                  display: "inline-block",
                }}
              >
                {clean}
              </span>
            );
          })}
        </span>
      </div>
    </div>
  );
};
