import React from "react";
import { Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { StylePreset } from "../../dna/style-registry";
import { MINIMAL_THEME } from "../../minimal-line/theme";
import { sanitizeUzbek } from "../../minimal-line/components/Primitives";
import { getSpringConfig, StyledWordHeadline } from "./StyledBackdrop";
import { renderHybridTemplate } from "./HybridScenes";
import { StyleShowcaseScene } from "./StyleShowcaseScenes";

export interface HybridNodeItem {
  x: number;
  y: number;
  label: string;
  sublabel?: string | undefined;
  active?: boolean | undefined;
  delay?: number | undefined;
}

export interface HybridPathItem {
  d: string;
  dashed?: boolean | undefined;
  highlight?: boolean | undefined;
  delay?: number | undefined;
}

export interface StyledSceneItem {
  id: string;
  template: string;
  index: number;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  title?: string | undefined;
  highlightWord?: string | undefined;
  subtitle?: string | undefined;
  statValue?: string | undefined;
  statTarget?: number | undefined;
  statSuffix?: string | undefined;
  leftLabel?: string | undefined;
  rightLabel?: string | undefined;
  imageSrc?: string | undefined;
  effect?: "none" | "steam" | "rain" | "glow" | "pulse" | undefined;
  zoomDirection?: "in" | "out" | "pan" | undefined;
  badgeText?: string | undefined;
  nodes?: HybridNodeItem[] | undefined;
  paths?: HybridPathItem[] | undefined;
}

export const SceneWrap: React.FC<{
  dur: number;
  noExit?: boolean | undefined;
  children: React.ReactNode;
}> = ({ dur, noExit = false, children }) => {
  const frame = useCurrentFrame();
  const exitOp = noExit
    ? 1
    : interpolate(frame, [Math.max(1, dur - 7), dur], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: MINIMAL_THEME.ease.in,
      });
  const exitScale = noExit
    ? 1
    : interpolate(frame, [Math.max(1, dur - 7), dur], [1, 0.97], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: MINIMAL_THEME.ease.in,
      });

  return (
    <div style={{ position: "absolute", inset: 0, opacity: exitOp, transform: `scale(${exitScale})`, pointerEvents: "none" }}>
      {children}
    </div>
  );
};

export const SvgLayer: React.FC<{ style: StylePreset; children: React.ReactNode }> = ({ style, children }) => {
  const filterId = style.stroke.glowBlur > 0 ? "url(#styleGlow)" : style.stroke.roughness > 0 ? "url(#styleChalk)" : undefined;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        {style.stroke.glowBlur > 0 && (
          <filter id="styleGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={style.stroke.glowBlur * 0.45} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
        {style.stroke.roughness > 0 && (
          <filter id="styleChalk">
            <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={style.stroke.roughness * 2.2} />
          </filter>
        )}
      </defs>
      <g filter={filterId}>{children}</g>
    </svg>
  );
};

export const StyledCardBox: React.FC<{
  style: StylePreset;
  children: React.ReactNode;
  width?: string | undefined;
}> = ({ style, children, width = "100%" }) => {
  const boxShadow = style.stroke.hardShadow
    ? `10px 10px 0px ${style.colors.ink}`
    : style.id === "10-explainer-3d"
    ? `0 22px 0 ${style.colors.faint}, 0 36px 60px rgba(15, 23, 42, 0.14)`
    : style.themeMode === "dark"
    ? `0 24px 60px rgba(0, 0, 0, 0.45), 0 0 32px ${style.colors.heroSoft}`
    : "0 24px 54px rgba(20, 20, 19, 0.08)";

  return (
    <div
      style={{
        width,
        backgroundColor: style.colors.surface,
        border: `${style.stroke.borderWidth}px solid ${style.colors.ink}`,
        borderRadius: style.stroke.cardRadius,
        padding: "46px 42px",
        boxShadow,
        textAlign: "center",
      }}
    >
      {children}
    </div>
  );
};

const RenderSceneTemplate: React.FC<{
  sc: StyledSceneItem;
  style: StylePreset;
  vocalEnergy: number;
}> = ({ sc, style, vocalEnergy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sc.durationFrames;
  const spCfg = getSpringConfig(style);
  const sw = style.stroke.lineWidth;

  if (sc.template === "style-showcase") {
    const showcaseNode = <StyleShowcaseScene sc={sc} style={style} vocalEnergy={vocalEnergy} />;
    return showcaseNode;
  }

  if (sc.template.startsWith("hybrid-")) {
    const hybridNode = renderHybridTemplate(sc, style, vocalEnergy);
    if (hybridNode) return <>{hybridNode}</>;
  }

  switch (sc.template) {
    case "s01_shock_90": {
      const rawP = spring({ frame, fps, config: spCfg });
      const p = sc.index === 1 ? 0.90 + 0.10 * rawP : rawP;
      const target = sc.statTarget ?? 90;
      const pct = Math.round(interpolate(p, [0, 1], [sc.index === 1 ? Math.round(target * 0.88) : 0, target], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 30, fontWeight: 700, letterSpacing: "0.09em", color: style.colors.muted }}>
              {sanitizeUzbek(sc.subtitle || "STATISTIKA")}
            </div>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 184, lineHeight: 0.95, fontVariantNumeric: "tabular-nums", color: style.colors.hero, marginTop: 18 }}>
              {pct}{sc.statSuffix || "%"}
            </div>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 54, color: style.colors.ink, marginTop: 14 }}>
              {sanitizeUzbek(sc.title || "odam tashlab ketadi")}
            </div>
          </div>
          <SvgLayer style={style}>
            {Array.from({ length: 10 }).map((_, i) => {
              const col = i % 5;
              const row = Math.floor(i / 5);
              const x = 220 + col * 160;
              const y = 960 + row * 150;
              const dp = spring({ frame: Math.max(0, frame - i * 2), fps, config: spCfg });
              const isSurv = i === 9;
              const dropY = !isSurv ? interpolate(frame, [18 + i * 2, 36 + i * 2], [0, 34], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.in }) : 0;
              return (
                <g key={i} transform={`translate(${x}, ${y + dropY})`}>
                  <circle cx="0" cy="0" r={26 * dp} fill={isSurv ? style.colors.ink : "none"} stroke={isSurv ? style.colors.ink : style.colors.muted} strokeWidth="3.5" opacity={isSurv ? 1 : 0.45} />
                  {!isSurv && <path d="M-11,-11 L11,11 M11,-11 L-11,11" stroke={style.colors.muted} strokeWidth="3" opacity={dp * 0.65} />}
                </g>
              );
            })}
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s02_day20_wall": {
      const lineT = interpolate(frame, [0, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });
      const dropT = interpolate(frame, [24, 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.in });
      const wallP = spring({ frame: Math.max(0, frame - 8), fps, config: spCfg });
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 280, left: 76, right: 76, textAlign: "center" }}>
            <StyledWordHeadline text={sc.title || "Aynan 20-kunda"} style={style} highlightWord={sc.highlightWord || "20-kunda"} fontSize={76} />
          </div>
          <SvgLayer style={style}>
            <line x1="140" y1="980" x2="940" y2="980" stroke={style.colors.faint} strokeWidth="2.5" />
            <line x1="740" y1="740" x2="740" y2={740 + 420 * wallP} stroke={style.colors.ink} strokeWidth={sw * 0.8} strokeDasharray="10 10" />
            <text x="740" y="705" textAnchor="middle" fill={style.colors.hero} fontFamily={MINIMAL_THEME.fonts.display} fontSize="42" opacity={wallP}>
              {sanitizeUzbek(sc.rightLabel || "20-KUN")}
            </text>
            <line x1="140" y1="970" x2={140 + lineT * 600} y2={970 - lineT * 28} stroke={style.colors.ink} strokeWidth={sw} strokeLinecap="round" />
            <path d={`M740,942 Q790,${942 + dropT * 110} 810,${942 + dropT * 250}`} fill="none" stroke={style.colors.hero} strokeWidth={sw} strokeDasharray="8 8" opacity={dropT > 0.02 ? 1 : 0} />
            <circle cx={740 + dropT * 70} cy={942 + dropT * 250} r="13" fill={style.colors.hero} opacity={lineT > 0.9 ? 1 : 0} />
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s03_micro_1pct": {
      const draw = interpolate(frame, [2, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });
      const pop = spring({ frame, fps, config: spCfg });
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 136, color: style.colors.hero, lineHeight: 1 }}>
              {sanitizeUzbek(sc.statValue || "+1%")}
            </div>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.serif, fontStyle: "italic", fontSize: 44, color: style.colors.ink, marginTop: 18 }}>
              {sanitizeUzbek(sc.title || "juda kichik ko‘rinadi")}
            </div>
          </div>
          <SvgLayer style={style}>
            <line x1="140" y1="1030" x2="940" y2="1030" stroke={style.colors.faint} strokeWidth="2.5" />
            <line x1="160" y1="1026" x2={160 + draw * 740} y2={1026 - draw * 12} stroke={style.colors.ink} strokeWidth={sw} strokeLinecap="round" />
            {[0, 1, 2, 3].map((i) => (
              <g key={i} opacity={interpolate(draw, [i * 0.25, i * 0.25 + 0.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <line x1={160 + i * 240} y1="1005" x2={160 + i * 240} y2="1055" stroke={style.colors.muted} strokeWidth="2.5" />
                <text x={160 + i * 240} y="1102" textAnchor="middle" fill={style.colors.muted} fontFamily={MINIMAL_THEME.fonts.body} fontSize="26" fontWeight="700">
                  {i + 1}-kun
                </text>
              </g>
            ))}
            <circle cx={160 + draw * 740} cy={1026 - draw * 12} r={14 * pop} fill={style.colors.hero} />
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s04_week1_zero": {
      const p = spring({ frame, fps, config: spCfg });
      const wobble = Math.sin(frame / 5) * 2.5 * (1 - Math.min(1, frame / 35));
      const isComic = style.id === "02-comic-art";
      const starPts: string[] = [];
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI) / 8;
        const r = i % 2 === 0 ? 156 : 116;
        starPts.push(`${(540 + Math.cos(ang) * r).toFixed(1)},${(456 + Math.sin(ang) * r).toFixed(1)}`);
      }
      return (
        <SceneWrap dur={dur} noExit={sc.index === 1}>
          {isComic && (
            <SvgLayer style={style}>
              <polygon points={starPts.join(" ")} fill="#FACC15" stroke="#111111" strokeWidth="6" strokeLinejoin="round" />
            </SvgLayer>
          )}
          <div style={{ position: "absolute", top: 235, left: 76, right: 76, textAlign: "center" }}>
            <div style={{ display: isComic ? "inline-block" : "block", backgroundColor: isComic ? "#FFFFFF" : "transparent", border: isComic ? "4px solid #111111" : "none", boxShadow: isComic ? "5px 5px 0 #111111" : "none", padding: isComic ? "6px 22px" : 0, borderRadius: 10, fontFamily: MINIMAL_THEME.fonts.body, fontSize: 28, fontWeight: 800, letterSpacing: "0.08em", color: isComic ? "#111111" : style.colors.muted }}>
              {sanitizeUzbek(sc.subtitle || "1-HAFTA NATIJASI")}
            </div>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: isComic ? 148 : 170, lineHeight: 1.0, color: isComic ? "#EF4444" : style.colors.ink, textShadow: isComic ? "5px 5px 0 #111111" : undefined, marginTop: isComic ? 86 : 18, transform: `scale(${interpolate(p, [0, 1], [0.92, 1])})` }}>
              {sanitizeUzbek(sc.statValue || "0.00")}
            </div>
            <div style={{ display: isComic ? "inline-block" : "block", backgroundColor: isComic ? "#FFFFFF" : "transparent", border: isComic ? "4px solid #111111" : "none", boxShadow: isComic ? "5px 5px 0 #111111" : "none", borderRadius: 12, padding: isComic ? "10px 26px" : 0, fontFamily: isComic ? MINIMAL_THEME.fonts.display : MINIMAL_THEME.fonts.serif, fontStyle: isComic ? "normal" : "italic", fontSize: isComic ? 38 : 42, color: isComic ? "#111111" : style.colors.hero, marginTop: isComic ? 115 : 18 }}>
              {sanitizeUzbek(sc.title || "noldek ko‘rinadi")}
            </div>
          </div>
          <SvgLayer style={style}>
            {isComic && (
              <>
                <rect x="155" y="794" width="780" height="450" rx="22" fill="#111111" />
                <rect x="145" y="784" width="780" height="450" rx="22" fill="#FFFFFF" stroke="#111111" strokeWidth="7" />
              </>
            )}
            <path d="M270,1150 A270,270 0 0,1 810,1150" fill="none" stroke={isComic ? "#E5E7EB" : style.colors.faint} strokeWidth={isComic ? "22" : "10"} strokeLinecap="round" />
            <line x1="540" y1="1150" x2={305 + wobble} y2={1138 - Math.abs(wobble) * 3} stroke={style.colors.hero} strokeWidth={isComic ? "12" : "7"} strokeLinecap="round" />
            <circle cx="540" cy="1150" r={isComic ? "22" : "16"} fill={style.colors.ink} />
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s05_week2_gap": {
      const draw = interpolate(frame, [0, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });
      const isComic = style.id === "02-comic-art";
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
            <StyledWordHeadline text={sc.title || "2-haftada ham farq yo‘q"} style={style} highlightWord={sc.highlightWord || "yo‘q"} fontSize={70} />
          </div>
          <SvgLayer style={style}>
            {isComic && (
              <>
                <rect x="122" y="654" width="848" height="580" rx="22" fill="#111111" />
                <rect x="108" y="640" width="848" height="580" rx="22" fill="#FFFFFF" stroke="#111111" strokeWidth="7" />
              </>
            )}
            <line x1="150" y1="1090" x2="930" y2="1090" stroke={isComic ? "#111111" : style.colors.faint} strokeWidth={isComic ? "4" : "2.5"} />
            <line x1="150" y1="1090" x2={150 + draw * 760} y2={1090 - draw * 360} stroke={style.colors.muted} strokeWidth="5" strokeDasharray="12 10" />
            <path d="M150,1090 Q520,1084 910,1040" fill="none" stroke={style.colors.ink} strokeWidth={sw} strokeDasharray="800" strokeDashoffset={800 * (1 - draw)} />
            <g opacity={interpolate(draw, [0.5, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
              <line x1="760" y1="815" x2="760" y2="1048" stroke={style.colors.hero} strokeWidth="5" strokeDasharray="6 6" />
              <circle cx="760" cy="1055" r="14" fill={style.colors.hero} />
              <rect x="650" y="902" width="220" height="58" rx="10" fill={isComic ? "#FACC15" : "transparent"} stroke={isComic ? "#111111" : "none"} strokeWidth="4" />
              <text x="760" y="942" textAnchor="middle" fill={isComic ? "#111111" : style.colors.hero} fontFamily={MINIMAL_THEME.fonts.display} fontSize="32">
                {sanitizeUzbek(sc.rightLabel || "FARQ YO‘Q")}
              </text>
            </g>
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s06_brain_linear": {
      const draw = interpolate(frame, [0, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
            <StyledWordHeadline text={sc.title || "Miyamiz darhol natija kutadi"} style={style} highlightWord={sc.highlightWord || "darhol"} fontSize={68} />
          </div>
          <SvgLayer style={style}>
            <line x1="180" y1="680" x2="180" y2="1150" stroke={style.colors.faint} strokeWidth="2.5" />
            <line x1="180" y1="1150" x2="900" y2="1150" stroke={style.colors.faint} strokeWidth="2.5" />
            <line x1="180" y1="1150" x2={180 + draw * 680} y2={1150 - draw * 430} stroke={style.colors.ink} strokeWidth={sw} strokeLinecap="round" />
            <circle cx={180 + draw * 680} cy={1150 - draw * 430} r="15" fill={style.colors.hero} />
            <text x={180 + draw * 680} y={1105 - draw * 430} textAnchor="middle" fill={style.colors.hero} fontFamily={MINIMAL_THEME.fonts.display} fontSize="32">
              {sanitizeUzbek(sc.rightLabel || "TEZ NATIJA!")}
            </text>
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s07_no_add_slash": {
      const p = spring({ frame, fps, config: spCfg });
      const slash = interpolate(frame, [14, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
            <StyledWordHeadline text={sc.title || "Kichik qadamlar qo‘shilmaydi"} style={style} highlightWord={sc.highlightWord || "qo‘shilmaydi"} highlightInHero={false} fontSize={66} />
          </div>
          <SvgLayer style={style}>
            <text x="540" y="960" textAnchor="middle" fill={style.colors.muted} fontFamily={MINIMAL_THEME.fonts.display} fontSize="96" opacity={p}>
              {sanitizeUzbek(sc.statValue || "1 + 1 + 1")}
            </text>
            <line x1="210" y1="1010" x2={210 + slash * 660} y2={1010 - slash * 170} stroke={style.colors.hero} strokeWidth="12" strokeLinecap="round" />
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s08_multiply_bars": {
      const heights = [120, 155, 200, 255, 325, 415];
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
            <StyledWordHeadline text={sc.title || "Ular ko‘payadi"} style={style} highlightWord={sc.highlightWord || "ko‘payadi"} fontSize={80} />
          </div>
          <SvgLayer style={style}>
            <line x1="140" y1="1140" x2="940" y2="1140" stroke={style.colors.ink} strokeWidth="4" />
            {heights.map((h, i) => {
              const p = spring({ frame: Math.max(0, frame - i * 3), fps, config: spCfg });
              const x = 210 + i * 130;
              const isLast = i === heights.length - 1;
              return (
                <g key={i}>
                  <line x1={x} y1="1140" x2={x} y2={1140 - h * p} stroke={isLast ? style.colors.hero : style.colors.ink} strokeWidth={isLast ? "8" : sw} strokeLinecap="round" />
                  <circle cx={x} cy={1140 - h * p} r={isLast ? 13 * p : 8 * p} fill={isLast ? style.colors.hero : style.colors.ink} />
                  <text x={x} y="1188" textAnchor="middle" fill={style.colors.muted} fontFamily={MINIMAL_THEME.fonts.body} fontSize="24" fontWeight="700" opacity={p}>
                    ×1.01
                  </text>
                </g>
              );
            })}
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s09_day22_curve": {
      const draw = interpolate(frame, [2, Math.max(10, dur - 14)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.inOut });
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
            <StyledWordHeadline text={sc.title || "22-kundan keyin chiziq egiladi"} style={style} highlightWord={sc.highlightWord || "egiladi"} fontSize={68} />
          </div>
          <SvgLayer style={style}>
            <line x1="140" y1="1100" x2="940" y2="1100" stroke={style.colors.faint} strokeWidth="2.5" strokeDasharray="6 6" />
            <path d="M140,1096 C380,1096 480,1080 560,1035 C680,965 780,790 920,560" fill="none" stroke={style.colors.ink} strokeWidth={sw} strokeLinecap="round" strokeDasharray="1100" strokeDashoffset={1100 * (1 - draw)} />
            <text x="560" y="1165" textAnchor="middle" fill={style.colors.hero} fontFamily={MINIMAL_THEME.fonts.display} fontSize="32" opacity={interpolate(draw, [0.35, 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
              {sanitizeUzbek(sc.rightLabel || "22-KUN")}
            </text>
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s10_turning_vertex": {
      const dotP = spring({ frame, fps, config: spCfg });
      const ring = interpolate(frame, [2, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 280, left: 76, right: 76, textAlign: "center" }}>
            <StyledWordHeadline text={sc.title || "Bu — burilish nuqtasi"} style={style} highlightWord={sc.highlightWord || "burilish"} fontSize={76} />
          </div>
          <SvgLayer style={style}>
            <path d="M120,1040 Q480,1030 940,680" fill="none" stroke={style.colors.ink} strokeWidth={sw + 1} strokeLinecap="round" />
            <circle cx="520" cy="942" r={22 + ring * 135} fill="none" stroke={style.colors.hero} strokeWidth="3.5" opacity={1 - ring} />
            <circle cx="520" cy="942" r={42 * dotP} fill={style.colors.heroSoft} />
            <circle cx="520" cy="942" r={20 * dotP} fill={style.colors.hero} />
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s11_climb_counter": {
      const draw = interpolate(frame, [0, Math.max(8, dur - 8)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.inOut });
      const target = sc.statTarget ?? 37.78;
      const val = interpolate(draw, [0, 1], [1.0, target], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const pts: string[] = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        pts.push(`${i === 0 ? "M" : "L"}${(150 + t * 760).toFixed(1)},${(1160 - Math.pow(t, 3.2) * 510).toFixed(1)}`);
      }
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 240, left: 76, right: 76, textAlign: "center" }}>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 30, fontWeight: 700, letterSpacing: "0.08em", color: style.colors.muted }}>
              {sanitizeUzbek(sc.subtitle || "1 YIL · HAR KUNI +1%")}
            </div>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 138, lineHeight: 1.0, fontVariantNumeric: "tabular-nums", color: style.colors.hero, marginTop: 12 }}>
              {val.toFixed(2)}{sc.statSuffix || "×"}
            </div>
          </div>
          <SvgLayer style={style}>
            <line x1="150" y1="620" x2="150" y2="1200" stroke={style.colors.faint} strokeWidth="2.5" />
            <line x1="150" y1="1160" x2="925" y2="1160" stroke={style.colors.faint} strokeWidth="2.5" />
            <path d={pts.join(" ")} fill="none" stroke={style.colors.ink} strokeWidth={sw + 1} strokeLinecap="round" strokeDasharray="1150" strokeDashoffset={1150 * (1 - draw)} />
            <circle cx="150" cy="1160" r="9" fill={style.colors.ink} />
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s12_peak_37x": {
      const barP = spring({ frame, fps, config: spCfg });
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 240, left: 76, right: 76, textAlign: "center" }}>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 144, color: style.colors.hero, lineHeight: 1 }}>
              {sanitizeUzbek(sc.statValue || "37.78×")}
            </div>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.serif, fontStyle: "italic", fontSize: 42, color: style.colors.ink, marginTop: 14 }}>
              {sanitizeUzbek(sc.title || "1.01³⁶⁵ barobar kuchliroq")}
            </div>
          </div>
          <SvgLayer style={style}>
            <line x1="200" y1="1200" x2="880" y2="1200" stroke={style.colors.ink} strokeWidth="3.5" />
            <rect x="300" y={1200 - 22 * barP} width="120" height={22 * barP} rx="6" fill={style.colors.muted} />
            <text x="360" y="1250" textAnchor="middle" fill={style.colors.muted} fontFamily={MINIMAL_THEME.fonts.body} fontSize="28" fontWeight="700">
              {sanitizeUzbek(sc.leftLabel || "1.00× (Boshi)")}
            </text>
            <rect x="640" y={1200 - 480 * barP} width="130" height={480 * barP} rx={Math.min(14, style.stroke.cardRadius)} fill={style.colors.ink} />
            <text x="705" y="1250" textAnchor="middle" fill={style.colors.ink} fontFamily={MINIMAL_THEME.fonts.display} fontSize="30">
              {sanitizeUzbek(sc.rightLabel || "37.78× (1 yil)")}
            </text>
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s13_decay_zero": {
      const draw = interpolate(frame, [0, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });
      const pts: string[] = [];
      for (let i = 0; i <= 32; i++) {
        const t = i / 32;
        pts.push(`${i === 0 ? "M" : "L"}${(170 + t * 720).toFixed(1)},${(860 + (1 - Math.exp(-3.4 * t)) * 280).toFixed(1)}`);
      }
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 260, left: 76, right: 76, textAlign: "center" }}>
            <StyledWordHeadline text={sc.title || "Orqaga ketsangiz — nol"} style={style} highlightWord={sc.highlightWord || "nol"} fontSize={74} />
          </div>
          <SvgLayer style={style}>
            <line x1="170" y1="860" x2="910" y2="860" stroke={style.colors.faint} strokeWidth="2.5" />
            <defs>
              <clipPath id="styledDecayClip">
                <rect x="170" y="850" width={Math.max(0, draw * 740)} height="340" />
              </clipPath>
            </defs>
            <path d={pts.join(" ")} fill="none" stroke={style.colors.hero} strokeWidth={sw} strokeDasharray="11 10" clipPath="url(#styledDecayClip)" />
            <circle cx="170" cy="860" r="10" fill={style.colors.ink} />
            <text x="880" y="1205" textAnchor="end" fill={style.colors.hero} fontFamily={MINIMAL_THEME.fonts.display} fontSize="42" opacity={interpolate(draw, [0.65, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
              {sanitizeUzbek(sc.statValue || "0.99³⁶⁵ = 0.03×")}
            </text>
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s14_circle_hold": {
      const draw = interpolate(frame, [0, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });
      const pulse = 1 + vocalEnergy * 0.16;
      const isComic = style.id === "02-comic-art";
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
            <StyledWordHeadline text={sc.title || "Chizig‘ingiz hali egilish bosqichida"} style={style} highlightWord={sc.highlightWord || "egilish"} fontSize={64} />
          </div>
          <SvgLayer style={style}>
            {isComic && (
              <>
                <circle cx="552" cy="942" r="285" fill="#111111" />
                <circle cx="540" cy="930" r="285" fill="#FFFFFF" stroke="#111111" strokeWidth="8" />
                <circle cx="540" cy="930" r="250" fill="#FEF3C7" stroke="#111111" strokeWidth="4" strokeDasharray="16 12" />
              </>
            )}
            <circle cx="540" cy="930" r="270" fill="none" stroke={style.colors.ink} strokeWidth={isComic ? "8" : "4"} strokeDasharray="1700" strokeDashoffset={1700 * (1 - draw)} transform="rotate(-90 540 930)" />
            <path d="M365,1025 Q520,1010 685,815" fill="none" stroke={style.colors.ink} strokeWidth={sw} strokeLinecap="round" strokeDasharray="480" strokeDashoffset={480 * (1 - draw)} />
            <circle cx="685" cy="815" r={16 * draw * pulse} fill={style.colors.hero} stroke={isComic ? "#111111" : "none"} strokeWidth="4" />
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s15_save_bookmark": {
      const p = spring({ frame, fps, config: spCfg });
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 490, left: 80, right: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 38, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1])})` }}>
            <svg width="180" height="220" viewBox="0 0 180 220">
              <path d="M30,20 H150 V200 L90,152 L30,200 Z" fill={style.colors.heroSoft} stroke={style.colors.hero} strokeWidth="8" strokeLinejoin="round" />
            </svg>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 66, color: style.colors.ink, textAlign: "center" }}>
              {sanitizeUzbek(sc.title || "Videoni saqlab qo‘ying")}
            </div>
          </div>
        </SceneWrap>
      );
    }

    case "generic-stat": {
      const rawP = spring({ frame, fps, config: spCfg });
      const p = sc.index === 1 ? 0.92 + 0.08 * rawP : rawP;
      return (
        <SceneWrap dur={dur} noExit={sc.index === 1}>
          <div style={{ position: "absolute", top: 380, left: 80, right: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 28, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [28, 0])}px) scale(${interpolate(p, [0, 1], [0.94, 1])})` }}>
            <StyledCardBox style={style}>
              <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 28, fontWeight: 700, letterSpacing: "0.08em", color: style.colors.muted }}>
                {sanitizeUzbek(sc.subtitle || "ASOSIY RAQAM")}
              </div>
              <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 152, lineHeight: 1.0, fontVariantNumeric: "tabular-nums", color: style.colors.hero, marginTop: 14 }}>
                {sanitizeUzbek(sc.statValue || "100%")}
              </div>
              <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 52, lineHeight: 1.15, color: style.colors.ink, marginTop: 18 }}>
                {sanitizeUzbek(sc.title || "")}
              </div>
            </StyledCardBox>
          </div>
        </SceneWrap>
      );
    }

    case "generic-contrast": {
      const rawP = spring({ frame, fps, config: spCfg });
      const p = sc.index === 1 ? 0.92 + 0.08 * rawP : rawP;
      const isUz = /[o‘g‘]|oldin|natija|qadam/i.test(`${sc.title || ""} ${sc.leftLabel || ""} ${sc.rightLabel || ""}`);
      return (
        <SceneWrap dur={dur} noExit={sc.index === 1}>
          <div style={{ position: "absolute", top: 310, left: 76, right: 76, textAlign: "center" }}>
            <StyledWordHeadline text={sc.title || "Difference"} style={style} highlightWord={sc.highlightWord} fontSize={66} immediate={sc.index === 1} />
            <div style={{ display: "flex", gap: 24, marginTop: 70, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [26, 0])}px)` }}>
              <div style={{ flex: 1, padding: "42px 26px", borderRadius: style.stroke.cardRadius, border: `${style.stroke.borderWidth}px solid ${style.colors.faint}`, backgroundColor: style.colors.surface }}>
                <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 24, fontWeight: 700, color: style.colors.muted }}>{isUz ? "OLDIN" : "BEFORE"}</div>
                <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 40, color: style.colors.muted, marginTop: 14 }}>{sanitizeUzbek(sc.leftLabel || "0×")}</div>
              </div>
              <div style={{ flex: 1, padding: "42px 26px", borderRadius: style.stroke.cardRadius, border: `${style.stroke.borderWidth}px solid ${style.colors.ink}`, backgroundColor: style.colors.surface, boxShadow: style.stroke.hardShadow ? `8px 8px 0px ${style.colors.ink}` : `0 18px 40px ${style.colors.heroSoft}` }}>
                <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 24, fontWeight: 700, color: style.colors.hero }}>{isUz ? "NATIJA" : "RESULT"}</div>
                <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 40, color: style.colors.ink, marginTop: 14 }}>{sanitizeUzbek(sc.rightLabel || "37×")}</div>
              </div>
            </div>
          </div>
        </SceneWrap>
      );
    }

    case "generic-headline": {
      const draw = interpolate(frame, [0, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });
      return (
        <SceneWrap dur={dur}>
          <div style={{ position: "absolute", top: 480, left: 80, right: 80, textAlign: "center" }}>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 28, fontWeight: 700, letterSpacing: "0.08em", color: style.colors.muted, marginBottom: 20 }}>
              {sanitizeUzbek(sc.subtitle || `QADAM ${sc.index}`)}
            </div>
            <StyledWordHeadline text={sc.title || ""} style={style} highlightWord={sc.highlightWord} fontSize={72} immediate={sc.index === 1} />
          </div>
          <SvgLayer style={style}>
            <line x1="220" y1="980" x2={220 + draw * 640} y2="980" stroke={style.colors.hero} strokeWidth={sw} strokeLinecap="round" />
            <circle cx={220 + draw * 640} cy="980" r="12" fill={style.colors.hero} />
          </SvgLayer>
        </SceneWrap>
      );
    }

    case "s16_comment_cta":
    default: {
      const cardP = spring({ frame, fps, config: spCfg });
      const pillP = spring({ frame: Math.max(0, frame - 14), fps, config: spCfg });
      const isUzCta = /obuna|izoh|komment|do\u2018st/i.test(`${sc.leftLabel || ""} ${sc.title || ""} ${sc.badgeText || ""}`);
      const isKeywordCta = Boolean(sc.badgeText || sc.leftLabel === "OBUNA BO\u2018LING" || sc.leftLabel === "SUBSCRIBE");
      return (
        <SceneWrap dur={dur} noExit>
          <div style={{ position: "absolute", top: 470, left: 80, right: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
            <div style={{ width: "100%", opacity: cardP, transform: `translateY(${interpolate(cardP, [0, 1], [28, 0])}px) scale(${interpolate(cardP, [0, 1], [0.94, 1])})` }}>
              <StyledCardBox style={style}>
                <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 28, fontWeight: 700, letterSpacing: "0.08em", color: style.colors.muted }}>
                  {sanitizeUzbek(sc.subtitle || "NEXT STEP")}
                </div>
                <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 54, lineHeight: 1.15, color: style.colors.ink, marginTop: 16 }}>
                  {sanitizeUzbek(sc.title || "Comment below:")}
                </div>
                {isKeywordCta ? (
                  <>
                    <div
                      style={{
                        display: "inline-block",
                        marginTop: 22,
                        padding: "16px 46px",
                        borderRadius: 20,
                        backgroundColor: style.colors.hero,
                        color: "#FFFFFF",
                        fontFamily: MINIMAL_THEME.fonts.display,
                        fontSize: 66,
                        letterSpacing: "0.06em",
                      }}
                    >
                      {sanitizeUzbek(sc.rightLabel || "START")}
                    </div>
                    {sc.badgeText && (
                      <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 28, fontWeight: 600, color: style.colors.ink, marginTop: 20 }}>
                        {sanitizeUzbek(sc.badgeText)}
                      </div>
                    )}
                  </>
                ) : (
                  <div style={{ fontFamily: MINIMAL_THEME.fonts.serif, fontStyle: "italic", fontSize: 58, color: style.colors.hero, marginTop: 8 }}>
                    {sanitizeUzbek(sc.rightLabel || "comment below")}
                  </div>
                )}
              </StyledCardBox>
            </div>

            <div style={{ opacity: pillP, transform: `translateY(${interpolate(pillP, [0, 1], [18, 0])}px)`, display: "flex", gap: 18 }}>
              <div style={{ padding: "18px 34px", borderRadius: 999, backgroundColor: style.colors.ink, fontFamily: MINIMAL_THEME.fonts.display, fontSize: 26, color: style.colors.bg }}>
                {sanitizeUzbek(sc.leftLabel || (isKeywordCta ? (isUzCta ? "OBUNA BO\u2018LING" : "SUBSCRIBE") : "SAVE"))}
              </div>
              <div style={{ padding: "18px 34px", borderRadius: 999, border: `2px solid ${style.colors.ink}`, fontFamily: MINIMAL_THEME.fonts.display, fontSize: 26, color: style.colors.ink }}>
                {sanitizeUzbek(isKeywordCta ? (isUzCta ? "DO\u2018STGA YUBORING" : "SHARE TO A FRIEND") : "COMMENT \u2193")}
              </div>
            </div>
          </div>
        </SceneWrap>
      );
    }
  }
};

export const StyledScenes: React.FC<{
  scenes: StyledSceneItem[];
  style: StylePreset;
  speechEnvelope?: number[] | undefined;
}> = ({ scenes, style, speechEnvelope }) => {
  const frame = useCurrentFrame();
  const vocalEnergy = speechEnvelope?.[frame] ?? 0;

  return (
    <>
      {scenes.map((sc) => (
        <Sequence key={sc.id} from={sc.startFrame} durationInFrames={Math.max(1, sc.durationFrames)}>
          <RenderSceneTemplate sc={sc} style={style} vocalEnergy={vocalEnergy} />
        </Sequence>
      ))}
    </>
  );
};
