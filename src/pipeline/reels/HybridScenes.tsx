import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { StylePreset } from "../../dna/style-registry";
import { sanitizeUzbek } from "../../minimal-line/components/Primitives";
import { MINIMAL_THEME } from "../../minimal-line/theme";
import { getSpringConfig, StyledWordHeadline } from "./StyledBackdrop";
import { SceneWrap, SvgLayer, type StyledSceneItem } from "./StyledScenes";

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return `rgba(11,17,32,${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

/**
 * Style-matched Ken Burns backdrop for any 9:16 Hero or diagram illustration.
 * Uses the active StylePreset's background tone for top/bottom legibility scrims.
 */
const HybridArtBackdrop: React.FC<{
  src?: string | undefined;
  dur: number;
  style: StylePreset;
  zoomDirection?: "in" | "out" | "pan" | undefined;
  topScrimStop?: number;
  showPlaceholderLabel?: boolean;
}> = ({ src, dur, style, zoomDirection = "in", topScrimStop = 34, showPlaceholderLabel = true }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, Math.max(1, dur)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MINIMAL_THEME.ease.inOut,
  });

  const scale =
    zoomDirection === "out"
      ? interpolate(t, [0, 1], [1.07, 1.0])
      : zoomDirection === "pan"
      ? 1.06
      : interpolate(t, [0, 1], [1.0, 1.07]);
  const tx = zoomDirection === "pan" ? interpolate(t, [0, 1], [-18, 18]) : 0;

  const bgSolid = hexToRgba(style.colors.bg, 0.95);
  const bgMid = hexToRgba(style.colors.bg, 0.68);
  const bgZero = hexToRgba(style.colors.bg, 0.0);
  const bgBottom = hexToRgba(style.colors.bg, 0.78);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {src ? (
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transformOrigin: "50% 50%",
            transform: `translateX(${tx}px) scale(${scale})`,
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            top: 410,
            left: 88,
            right: 88,
            bottom: 350,
            borderRadius: style.stroke.cardRadius,
            border: `2.5px dashed ${style.colors.faint}`,
            backgroundColor: style.colors.surface,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            opacity: 0.9,
          }}
        >
          {showPlaceholderLabel && (
            <>
              <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 34, color: style.colors.hero }}>
                HERO RASM JOYI
              </div>
              <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 22, color: style.colors.muted, padding: "0 36px", textAlign: "center" }}>
                9:16 illyustratsiya qo‘yilgach shu kadr avtomatik jonlanadi
              </div>
            </>
          )}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, ${bgSolid} 0%, ${bgMid} 19%, ${bgZero} ${topScrimStop}%, ${bgZero} 72%, ${bgBottom} 89%, ${bgSolid} 100%)`,
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

const AtmosphericEffectOverlay: React.FC<{
  effect?: "none" | "steam" | "rain" | "glow" | "pulse" | undefined;
  style: StylePreset;
  vocalEnergy: number;
}> = ({ effect = "none", style, vocalEnergy }) => {
  const frame = useCurrentFrame();
  if (effect === "none") return null;

  if (effect === "steam") {
    const wisps = [
      { x: 480, phase: 0, amp: 14 },
      { x: 540, phase: 16, amp: 11 },
      { x: 605, phase: 31, amp: 16 },
    ];
    return (
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {wisps.map((w, idx) => {
          const cy = 980 - ((frame * 3.1 + w.phase * 9) % 300);
          const cx = w.x + Math.sin((frame + w.phase) / 14) * w.amp;
          const op = Math.sin(Math.min(1, Math.max(0, (980 - cy) / 300)) * Math.PI) * 0.36;
          return <circle key={idx} cx={cx} cy={cy} r={20 + idx * 5} fill="#FFF9EF" opacity={op} />;
        })}
      </svg>
    );
  }

  if (effect === "rain") {
    return (
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {Array.from({ length: 16 }).map((_, i) => {
          const x = 110 + ((i * 63) % 860);
          const y = 380 + ((frame * (18 + (i % 4) * 3) + i * 110) % 1060);
          return (
            <line
              key={i}
              x1={x}
              y1={y}
              x2={x - 10}
              y2={y + 42}
              stroke={style.colors.ink}
              strokeWidth="2"
              opacity="0.22"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
    );
  }

  if (effect === "glow" || effect === "pulse") {
    const r = 150 + Math.sin(frame / 9) * 18 + vocalEnergy * 24;
    return (
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <circle cx="540" cy="940" r={r} fill={style.colors.heroSoft} opacity={effect === "glow" ? 0.55 : 0.35} />
        {effect === "pulse" && (
          <circle
            cx="540"
            cy="940"
            r={r + 45}
            fill="none"
            stroke={style.colors.hero}
            strokeWidth="2.5"
            opacity="0.32"
          />
        )}
      </svg>
    );
  }

  return null;
};

/**
 * Renders generic JSON-driven hybrid templates (`hybrid-hero` and `hybrid-diagram`).
 * Returns null if template is not a hybrid template.
 */
export function renderHybridTemplate(
  sc: StyledSceneItem,
  style: StylePreset,
  vocalEnergy: number
): React.ReactNode | null {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sc.durationFrames;
  const spCfg = getSpringConfig(style);

  if (sc.template === "hybrid-hero") {
    const pillP = spring({ frame: Math.max(0, frame - 4), fps, config: spCfg });
    const immediate = sc.index === 1;
    return (
      <SceneWrap dur={dur} noExit={immediate}>
        <HybridArtBackdrop src={sc.imageSrc} dur={dur} style={style} zoomDirection={sc.zoomDirection} />
        <AtmosphericEffectOverlay effect={sc.effect} style={style} vocalEnergy={vocalEnergy} />
        <div style={{ position: "absolute", top: 196, left: 68, right: 68, textAlign: "center" }}>
          <StyledWordHeadline
            text={sc.title || ""}
            style={style}
            highlightWord={sc.highlightWord}
            fontSize={62}
            immediate={immediate}
          />
          {sc.badgeText && (
            <div
              style={{
                display: "inline-block",
                marginTop: 18,
                padding: "10px 26px",
                borderRadius: 999,
                backgroundColor: style.colors.ink,
                color: style.colors.bg,
                fontFamily: MINIMAL_THEME.fonts.body,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "0.06em",
                opacity: immediate ? 1 : pillP,
                transform: `scale(${immediate ? 1 : interpolate(pillP, [0, 1], [0.92, 1])})`,
              }}
            >
              {sanitizeUzbek(sc.badgeText)}
            </div>
          )}
        </div>
      </SceneWrap>
    );
  }

  if (sc.template === "hybrid-diagram") {
    const paths = sc.paths ?? [];
    const nodes = sc.nodes ?? [];
    const pulseWave = ((frame * 2.5) % 100) / 100;

    return (
      <SceneWrap dur={dur}>
        <HybridArtBackdrop src={sc.imageSrc} dur={dur} style={style} zoomDirection={sc.zoomDirection ?? "pan"} topScrimStop={30} showPlaceholderLabel={false} />
        <div style={{ position: "absolute", top: 196, left: 68, right: 68, textAlign: "center" }}>
          <StyledWordHeadline
            text={sc.title || ""}
            style={style}
            highlightWord={sc.highlightWord}
            fontSize={60}
            immediate={sc.index === 1}
          />
        </div>
        <SvgLayer style={style}>
          {style.id === "02-comic-art" && (
            <>
              <rect x="112" y="554" width="876" height="820" rx="24" fill="#111111" />
              <rect x="98" y="540" width="876" height="820" rx="24" fill="#FFFFFF" stroke="#111111" strokeWidth="7" />
            </>
          )}
          {paths.map((pItem, idx) => {
            const delay = pItem.delay ?? idx * 4;
            const draw = interpolate(frame, [delay, Math.max(delay + 12, Math.min(dur - 8, delay + 28))], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: MINIMAL_THEME.ease.out,
            });
            return (
              <path
                key={idx}
                d={pItem.d}
                fill="none"
                stroke={pItem.highlight ? style.colors.hero : style.colors.ink}
                strokeWidth={pItem.highlight ? (style.id === "02-comic-art" ? 10 : 7) : style.id === "02-comic-art" ? 7 : 4.5}
                strokeDasharray={pItem.dashed ? "12 10" : "1200"}
                strokeDashoffset={pItem.dashed ? 0 : 1200 * (1 - draw)}
                opacity={pItem.dashed ? draw * 0.85 : 1}
                strokeLinecap="round"
              />
            );
          })}

          {nodes.map((node, idx) => {
            const np = spring({ frame: Math.max(0, frame - (node.delay ?? idx * 5)), fps, config: spCfg });
            const isHero = node.active !== false;
            const boxW = Math.max(176, Math.min(340, node.label.length * 16 + 44));
            const boxH = node.sublabel ? 78 : 54;
            const bx = Math.max(36, Math.min(1044 - boxW, node.x - boxW / 2));
            const by = Math.max(380, Math.min(1480 - boxH, node.y - boxH - 22));

            return (
              <g key={idx} opacity={np}>
                {isHero && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={18 + pulseWave * 48}
                    fill="none"
                    stroke={style.colors.hero}
                    strokeWidth="3"
                    opacity={(1 - pulseWave) * 0.65}
                  />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={12 * np}
                  fill={isHero ? style.colors.hero : style.colors.ink}
                  stroke={style.colors.surface}
                  strokeWidth="3.5"
                />
                {style.stroke.hardShadow && (
                  <rect x={bx + 7} y={by + 7} width={boxW} height={boxH} rx="14" fill="#111111" />
                )}
                <rect
                  x={bx}
                  y={by}
                  width={boxW}
                  height={boxH}
                  rx="14"
                  fill={isHero ? style.colors.hero : style.id === "02-comic-art" ? "#FACC15" : style.colors.surface}
                  stroke="#111111"
                  strokeWidth={style.stroke.hardShadow ? "4.5" : "2.5"}
                />
                <text
                  x={bx + boxW / 2}
                  y={by + (node.sublabel ? 32 : 35)}
                  textAnchor="middle"
                  fill={isHero ? "#FFFFFF" : style.colors.ink}
                  fontFamily={MINIMAL_THEME.fonts.display}
                  fontSize="24"
                >
                  {sanitizeUzbek(node.label)}
                </text>
                {node.sublabel && (
                  <text
                    x={bx + boxW / 2}
                    y={by + 60}
                    textAnchor="middle"
                    fill={isHero ? "rgba(255,255,255,0.9)" : style.id === "02-comic-art" ? "#111111" : style.colors.muted}
                    fontFamily={MINIMAL_THEME.fonts.body}
                    fontSize="18"
                    fontWeight="700"
                  >
                    {sanitizeUzbek(node.sublabel)}
                  </text>
                )}
              </g>
            );
          })}
        </SvgLayer>
      </SceneWrap>
    );
  }

  return null;
}
