import React from "react";
import { Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MINIMAL_THEME } from "../theme";
import { LineEntrance, WordReveal } from "./Primitives";

export interface SceneSlot {
  id: string;
  index: number;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
}

interface ScenesProps {
  scenes: SceneSlot[];
  speechEnvelope?: number[] | undefined;
}

const SceneWrap: React.FC<{
  durationInFrames: number;
  noExit?: boolean | undefined;
  children: React.ReactNode;
}> = ({ durationInFrames, noExit = false, children }) => {
  const frame = useCurrentFrame();
  const exitOp = noExit
    ? 1
    : interpolate(frame, [Math.max(1, durationInFrames - 7), durationInFrames], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: MINIMAL_THEME.ease.in,
      });
  const exitScale = noExit
    ? 1
    : interpolate(frame, [Math.max(1, durationInFrames - 7), durationInFrames], [1, 0.97], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: MINIMAL_THEME.ease.in,
      });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: exitOp,
        transform: `scale(${exitScale})`,
        pointerEvents: "none",
      }}
    >
      {children}
    </div>
  );
};

// 1. Shock 90% Counter + 10-dot grid (9 drop out)
const Scene01Shock90: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const countP = spring({ frame, fps, config: { damping: 24, stiffness: 120, mass: 0.9 } });
  const pct = Math.round(interpolate(countP, [0, 1], [0, 90], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
        <LineEntrance delay={0} yFrom={24}>
          <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 32, fontWeight: 700, letterSpacing: "0.09em", color: MINIMAL_THEME.colors.muted }}>
            STATISTIKA
          </div>
        </LineEntrance>
        <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 184, lineHeight: 0.95, fontVariantNumeric: "tabular-nums", color: MINIMAL_THEME.colors.hero, marginTop: 18 }}>
          {pct}%
        </div>
        <LineEntrance delay={8} yFrom={20} style={{ marginTop: 16 }}>
          <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 54, color: MINIMAL_THEME.colors.ink }}>
            odam tashlab ketadi
          </div>
        </LineEntrance>
      </div>

      {/* 10-dot matrix: 9 muted/dropped, 1 surviving solid ink dot */}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 10 }).map((_, i) => {
          const col = i % 5;
          const row = Math.floor(i / 5);
          const x = 220 + col * 160;
          const y = 960 + row * 150;
          const p = spring({ frame: Math.max(0, frame - i * 2), fps, config: MINIMAL_THEME.spring.snappy });
          const isSurvivor = i === 9;
          const dropY = !isSurvivor ? interpolate(frame, [18 + i * 2, 36 + i * 2], [0, 34], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.in }) : 0;
          return (
            <g key={i} transform={`translate(${x}, ${y + dropY})`}>
              <circle
                cx="0"
                cy="0"
                r={26 * p}
                fill={isSurvivor ? MINIMAL_THEME.colors.ink : "none"}
                stroke={isSurvivor ? MINIMAL_THEME.colors.ink : MINIMAL_THEME.colors.muted}
                strokeWidth="3.5"
                opacity={isSurvivor ? 1 : 0.45}
              />
              {!isSurvivor && (
                <path d="M-11,-11 L11,11 M11,-11 L-11,11" stroke={MINIMAL_THEME.colors.muted} strokeWidth="3" opacity={p * 0.65} />
              )}
            </g>
          );
        })}
      </svg>
    </SceneWrap>
  );
};

// 2. Day-20 Wall Drop
const Scene02Day20Wall: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lineT = interpolate(frame, [0, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });
  const dropT = interpolate(frame, [24, 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.in });
  const wallP = spring({ frame: Math.max(0, frame - 8), fps, config: MINIMAL_THEME.spring.snappy });

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 280, left: 76, right: 76, textAlign: "center" }}>
        <WordReveal text="Aynan 20-kunda" delay={0} staggerFrames={3} highlightWord="20-kunda" style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 78, color: MINIMAL_THEME.colors.ink }} />
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <line x1="140" y1="980" x2="940" y2="980" stroke={MINIMAL_THEME.colors.faint} strokeWidth="2.5" />
        {/* 20-kun vertical wall */}
        <line x1="740" y1="740" x2="740" y2={740 + 420 * wallP} stroke={MINIMAL_THEME.colors.ink} strokeWidth="4" strokeDasharray="10 10" />
        <text x="740" y="705" textAnchor="middle" fill={MINIMAL_THEME.colors.hero} fontFamily={MINIMAL_THEME.fonts.display} fontSize="42" opacity={wallP}>
          20-KUN
        </text>
        {/* Running ink line hitting wall */}
        <line x1="140" y1="970" x2={140 + lineT * 600} y2={970 - lineT * 28} stroke={MINIMAL_THEME.colors.ink} strokeWidth="6" strokeLinecap="round" />
        {/* Drop break */}
        <path
          d={`M740,942 Q790,${942 + dropT * 110} 810,${942 + dropT * 250}`}
          fill="none"
          stroke={MINIMAL_THEME.colors.hero}
          strokeWidth="5"
          strokeDasharray="8 8"
          opacity={dropT > 0.02 ? 1 : 0}
        />
        <circle cx={740 + dropT * 70} cy={942 + dropT * 250} r="13" fill={MINIMAL_THEME.colors.hero} opacity={lineT > 0.9 ? 1 : 0} />
      </svg>
    </SceneWrap>
  );
};

// 3. +1% Micro-step Macro Zoom
const Scene03Micro1Pct: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = interpolate(frame, [2, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });
  const pop = spring({ frame, fps, config: MINIMAL_THEME.spring.snappy });

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
        <LineEntrance delay={0} yFrom={22}>
          <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 136, color: MINIMAL_THEME.colors.hero, lineHeight: 1 }}>
            +1%
          </div>
          <div style={{ fontFamily: MINIMAL_THEME.fonts.serif, fontStyle: "italic", fontSize: 44, color: MINIMAL_THEME.colors.ink, marginTop: 18 }}>
            juda kichik ko‘rinadi
          </div>
        </LineEntrance>
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <line x1="140" y1="1030" x2="940" y2="1030" stroke={MINIMAL_THEME.colors.faint} strokeWidth="2.5" />
        <line x1="160" y1="1026" x2={160 + draw * 740} y2={1026 - draw * 12} stroke={MINIMAL_THEME.colors.ink} strokeWidth="6" strokeLinecap="round" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} opacity={interpolate(draw, [i * 0.25, i * 0.25 + 0.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <line x1={160 + i * 240} y1="1005" x2={160 + i * 240} y2="1055" stroke={MINIMAL_THEME.colors.muted} strokeWidth="2.5" />
            <text x={160 + i * 240} y="1102" textAnchor="middle" fill={MINIMAL_THEME.colors.muted} fontFamily={MINIMAL_THEME.fonts.body} fontSize="26" fontWeight="700">
              {i + 1}-kun
            </text>
          </g>
        ))}
        <circle cx={160 + draw * 740} cy={1026 - draw * 12} r={14 * pop} fill={MINIMAL_THEME.colors.hero} />
      </svg>
    </SceneWrap>
  );
};

// 4. Week 1 = Zero Meter
const Scene04Week1Zero: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: MINIMAL_THEME.spring.smooth });
  const wobble = Math.sin(frame / 5) * 2.5 * (1 - Math.min(1, frame / 35));

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
        <LineEntrance delay={0} yFrom={20}>
          <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 32, fontWeight: 700, letterSpacing: "0.08em", color: MINIMAL_THEME.colors.muted }}>
            1-HAFTA NATIJASI
          </div>
        </LineEntrance>
        <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 170, lineHeight: 1.0, color: MINIMAL_THEME.colors.ink, marginTop: 18, transform: `scale(${interpolate(p, [0, 1], [0.9, 1])})` }}>
          0.00
        </div>
        <LineEntrance delay={8} yFrom={16} style={{ marginTop: 18 }}>
          <div style={{ fontFamily: MINIMAL_THEME.fonts.serif, fontStyle: "italic", fontSize: 42, color: MINIMAL_THEME.colors.hero }}>
            noldek ko‘rinadi
          </div>
        </LineEntrance>
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {/* Flat gauge */}
        <path d="M240,1080 A300,300 0 0,1 840,1080" fill="none" stroke={MINIMAL_THEME.colors.faint} strokeWidth="10" strokeLinecap="round" />
        <line x1="540" y1="1080" x2={280 + wobble} y2={1068 - Math.abs(wobble) * 3} stroke={MINIMAL_THEME.colors.hero} strokeWidth="7" strokeLinecap="round" />
        <circle cx="540" cy="1080" r="16" fill={MINIMAL_THEME.colors.ink} />
      </svg>
    </SceneWrap>
  );
};

// 5. Week 2 = Still Flat vs Expected Gap
const Scene05Week2Gap: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [0, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
        <WordReveal text="2-haftada ham farq yo‘q" delay={0} staggerFrames={3} highlightWord="yo‘q" style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 70, color: MINIMAL_THEME.colors.ink }} />
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <line x1="150" y1="1090" x2="930" y2="1090" stroke={MINIMAL_THEME.colors.faint} strokeWidth="2.5" />
        {/* Expected rising dashed */}
        <line x1="150" y1="1090" x2={150 + draw * 760} y2={1090 - draw * 360} stroke={MINIMAL_THEME.colors.muted} strokeWidth="4" strokeDasharray="10 10" />
        {/* Actual flat line */}
        <path d="M150,1090 Q520,1084 910,1040" fill="none" stroke={MINIMAL_THEME.colors.ink} strokeWidth="6" strokeDasharray="800" strokeDashoffset={800 * (1 - draw)} />
        {/* Gap arrow */}
        <g opacity={interpolate(draw, [0.5, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
          <line x1="760" y1="815" x2="760" y2="1048" stroke={MINIMAL_THEME.colors.hero} strokeWidth="3.5" strokeDasharray="6 6" />
          <circle cx="760" cy="1055" r="11" fill={MINIMAL_THEME.colors.hero} />
          <text x="760" y="945" textAnchor="middle" fill={MINIMAL_THEME.colors.hero} fontFamily={MINIMAL_THEME.fonts.display} fontSize="34">
            FARQ YO‘Q
          </text>
        </g>
      </svg>
    </SceneWrap>
  );
};

// 6. Brain Expects Instant Linear Result
const Scene06BrainLinear: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [0, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
        <WordReveal text="Miyamiz darhol natija kutadi" delay={0} staggerFrames={3} highlightWord="darhol" style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 68, color: MINIMAL_THEME.colors.ink }} />
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {/* Coordinate box */}
        <line x1="180" y1="680" x2="180" y2="1150" stroke={MINIMAL_THEME.colors.faint} strokeWidth="2.5" />
        <line x1="180" y1="1150" x2="900" y2="1150" stroke={MINIMAL_THEME.colors.faint} strokeWidth="2.5" />
        {/* Instant linear staircase / straight arrow */}
        <line x1="180" y1="1150" x2={180 + draw * 680} y2={1150 - draw * 430} stroke={MINIMAL_THEME.colors.ink} strokeWidth="6" strokeLinecap="round" />
        <circle cx={180 + draw * 680} cy={1150 - draw * 430} r="15" fill={MINIMAL_THEME.colors.hero} />
        <text x={180 + draw * 680} y={1105 - draw * 430} textAnchor="middle" fill={MINIMAL_THEME.colors.hero} fontFamily={MINIMAL_THEME.fonts.display} fontSize="32">
          TEZ NATIJA!
        </text>
      </svg>
    </SceneWrap>
  );
};

// 7. Addition Crossed Out ("1 + 1 + 1" slashed)
const Scene07NoAddSlash: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: MINIMAL_THEME.spring.snappy });
  const slash = interpolate(frame, [14, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
        <WordReveal text="Kichik qadamlar qo‘shilmaydi" delay={0} staggerFrames={3} highlightWord="qo‘shilmaydi" highlightColor={MINIMAL_THEME.colors.ink} style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 66, color: MINIMAL_THEME.colors.ink }} />
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <text x="540" y="960" textAnchor="middle" fill={MINIMAL_THEME.colors.muted} fontFamily={MINIMAL_THEME.fonts.display} fontSize="96" opacity={p}>
          1 + 1 + 1
        </text>
        {/* Bold terracotta diagonal slash */}
        <line
          x1="210"
          y1="1010"
          x2={210 + slash * 660}
          y2={1010 - slash * 170}
          stroke={MINIMAL_THEME.colors.hero}
          strokeWidth="12"
          strokeLinecap="round"
        />
      </svg>
    </SceneWrap>
  );
};

// 8. Multiplication Pillars ("Ular ko'payadi")
const Scene08MultiplyBars: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const heights = [120, 155, 200, 255, 325, 415];

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
        <LineEntrance delay={0} yFrom={24}>
          <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 82, color: MINIMAL_THEME.colors.ink }}>
            Ular <span style={{ fontFamily: MINIMAL_THEME.fonts.serif, fontStyle: "italic", color: MINIMAL_THEME.colors.hero }}>ko‘payadi</span>
          </div>
        </LineEntrance>
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <line x1="140" y1="1140" x2="940" y2="1140" stroke={MINIMAL_THEME.colors.ink} strokeWidth="4" />
        {heights.map((h, i) => {
          const p = spring({ frame: Math.max(0, frame - i * 3), fps, config: MINIMAL_THEME.spring.snappy });
          const x = 210 + i * 130;
          const isLast = i === heights.length - 1;
          return (
            <g key={i}>
              <line x1={x} y1="1140" x2={x} y2={1140 - h * p} stroke={isLast ? MINIMAL_THEME.colors.hero : MINIMAL_THEME.colors.ink} strokeWidth={isLast ? "8" : "5"} strokeLinecap="round" />
              <circle cx={x} cy={1140 - h * p} r={isLast ? 13 * p : 8 * p} fill={isLast ? MINIMAL_THEME.colors.hero : MINIMAL_THEME.colors.ink} />
              <text x={x} y="1188" textAnchor="middle" fill={MINIMAL_THEME.colors.muted} fontFamily={MINIMAL_THEME.fonts.body} fontSize="24" fontWeight="700" opacity={p}>
                ×1.01
              </text>
            </g>
          );
        })}
      </svg>
    </SceneWrap>
  );
};

// 9. Day-22 Curve Bend
const Scene09Day22Curve: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [2, 68], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.inOut });

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
        <WordReveal text="22-kundan keyin chiziq egiladi" delay={0} staggerFrames={3} highlightWord="egiladi" style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 68, color: MINIMAL_THEME.colors.ink }} />
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <line x1="140" y1="1100" x2="940" y2="1100" stroke={MINIMAL_THEME.colors.faint} strokeWidth="2.5" strokeDasharray="6 6" />
        <path
          d="M140,1096 C380,1096 480,1080 560,1035 C680,965 780,790 920,560"
          fill="none"
          stroke={MINIMAL_THEME.colors.ink}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray="1100"
          strokeDashoffset={1100 * (1 - draw)}
        />
        <text x="560" y="1165" textAnchor="middle" fill={MINIMAL_THEME.colors.hero} fontFamily={MINIMAL_THEME.fonts.display} fontSize="32" opacity={interpolate(draw, [0.35, 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
          22-KUN
        </text>
      </svg>
    </SceneWrap>
  );
};

// 10. Turning Point Vertex Shockwave
const Scene10TurningVertex: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dotP = spring({ frame, fps, config: { damping: 11, stiffness: 200, mass: 0.55 } });
  const ring = interpolate(frame, [2, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 280, left: 76, right: 76, textAlign: "center" }}>
        <LineEntrance delay={0} yFrom={20}>
          <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 78, color: MINIMAL_THEME.colors.ink }}>
            Bu — <span style={{ fontFamily: MINIMAL_THEME.fonts.serif, fontStyle: "italic", color: MINIMAL_THEME.colors.hero }}>burilish</span> nuqtasi
          </div>
        </LineEntrance>
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <path d="M120,1040 Q480,1030 940,680" fill="none" stroke={MINIMAL_THEME.colors.ink} strokeWidth="7" strokeLinecap="round" />
        <circle cx="520" cy="942" r={22 + ring * 135} fill="none" stroke={MINIMAL_THEME.colors.hero} strokeWidth="3.5" opacity={1 - ring} />
        <circle cx="520" cy="942" r={42 * dotP} fill={MINIMAL_THEME.colors.heroSoft} />
        <circle cx="520" cy="942" r={20 * dotP} fill={MINIMAL_THEME.colors.hero} />
      </svg>
    </SceneWrap>
  );
};

// 11. 365-Day Climb + Live Counter
const Scene11ClimbCounter: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [0, dur - 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.inOut });
  const val = interpolate(draw, [0, 1], [1.0, 37.78], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    pts.push(`${i === 0 ? "M" : "L"}${(150 + t * 760).toFixed(1)},${(1160 - Math.pow(t, 3.2) * 510).toFixed(1)}`);
  }

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 240, left: 76, right: 76, textAlign: "center" }}>
        <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 30, fontWeight: 700, letterSpacing: "0.08em", color: MINIMAL_THEME.colors.muted }}>
          1 YIL · HAR KUNI +1%
        </div>
        <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 138, lineHeight: 1.0, fontVariantNumeric: "tabular-nums", color: MINIMAL_THEME.colors.hero, marginTop: 12 }}>
          {val.toFixed(2)}×
        </div>
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <line x1="150" y1="620" x2="150" y2="1200" stroke={MINIMAL_THEME.colors.faint} strokeWidth="2.5" />
        <line x1="150" y1="1160" x2="925" y2="1160" stroke={MINIMAL_THEME.colors.faint} strokeWidth="2.5" />
        <path d={pts.join(" ")} fill="none" stroke={MINIMAL_THEME.colors.ink} strokeWidth="7" strokeLinecap="round" strokeDasharray="1150" strokeDashoffset={1150 * (1 - draw)} />
        <circle cx="150" cy="1160" r="9" fill={MINIMAL_THEME.colors.ink} />
      </svg>
    </SceneWrap>
  );
};

// 12. 37.78x Peak Lock + Scale Bar Comparison
const Scene12Peak37x: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const barP = spring({ frame, fps, config: MINIMAL_THEME.spring.smooth });

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 240, left: 76, right: 76, textAlign: "center" }}>
        <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 144, color: MINIMAL_THEME.colors.hero, lineHeight: 1 }}>
          37.78×
        </div>
        <div style={{ fontFamily: MINIMAL_THEME.fonts.serif, fontStyle: "italic", fontSize: 42, color: MINIMAL_THEME.colors.ink, marginTop: 14 }}>
          1.01³⁶⁵ barobar kuchliroq
        </div>
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <line x1="200" y1="1200" x2="880" y2="1200" stroke={MINIMAL_THEME.colors.ink} strokeWidth="3.5" />
        {/* 1x baseline bar */}
        <rect x="300" y={1200 - 22 * barP} width="120" height={22 * barP} rx="6" fill={MINIMAL_THEME.colors.muted} />
        <text x="360" y="1250" textAnchor="middle" fill={MINIMAL_THEME.colors.muted} fontFamily={MINIMAL_THEME.fonts.body} fontSize="28" fontWeight="700">
          1.00× (Boshi)
        </text>
        {/* 37.78x towering ink bar */}
        <rect x="640" y={1200 - 480 * barP} width="130" height={480 * barP} rx="12" fill={MINIMAL_THEME.colors.ink} />
        <text x="705" y="1250" textAnchor="middle" fill={MINIMAL_THEME.colors.ink} fontFamily={MINIMAL_THEME.fonts.display} fontSize="30">
          37.78× (1 yil)
        </text>
      </svg>
    </SceneWrap>
  );
};

// 13. Decay Contrast: -1%/day -> 0.03x (NOL)
const Scene13DecayZero: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [0, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });
  const pts: string[] = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    pts.push(`${i === 0 ? "M" : "L"}${(170 + t * 720).toFixed(1)},${(860 + (1 - Math.exp(-3.4 * t)) * 280).toFixed(1)}`);
  }

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 260, left: 76, right: 76, textAlign: "center" }}>
        <WordReveal text="Orqaga ketsangiz — nol" delay={0} staggerFrames={4} highlightWord="nol" style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 74, color: MINIMAL_THEME.colors.ink }} />
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <line x1="170" y1="860" x2="910" y2="860" stroke={MINIMAL_THEME.colors.faint} strokeWidth="2.5" />
        <defs>
          <clipPath id="s13DecayClip">
            <rect x="170" y="850" width={Math.max(0, draw * 740)} height="340" />
          </clipPath>
        </defs>
        <path d={pts.join(" ")} fill="none" stroke={MINIMAL_THEME.colors.hero} strokeWidth="6" strokeDasharray="11 10" clipPath="url(#s13DecayClip)" />
        <circle cx="170" cy="860" r="10" fill={MINIMAL_THEME.colors.ink} />
        <text x="880" y="1205" textAnchor="end" fill={MINIMAL_THEME.colors.hero} fontFamily={MINIMAL_THEME.fonts.display} fontSize="42" opacity={interpolate(draw, [0.65, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
          0.99³⁶⁵ = 0.03×
        </text>
      </svg>
    </SceneWrap>
  );
};

// 14. Closing Circle Insight
const Scene14CircleHold: React.FC<{ dur: number; vocalEnergy: number }> = ({ dur, vocalEnergy }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [0, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MINIMAL_THEME.ease.out });
  const pulse = 1 + vocalEnergy * 0.16;

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 270, left: 76, right: 76, textAlign: "center" }}>
        <WordReveal text="Chizig‘ingiz hali egilish bosqichida" delay={0} staggerFrames={3} highlightWord="egilish" style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 64, color: MINIMAL_THEME.colors.ink }} />
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <circle
          cx="540"
          cy="930"
          r="270"
          fill="none"
          stroke={MINIMAL_THEME.colors.ink}
          strokeWidth="4"
          strokeDasharray="1700"
          strokeDashoffset={1700 * (1 - draw)}
          transform="rotate(-90 540 930)"
        />
        <path d="M365,1025 Q520,1010 685,815" fill="none" stroke={MINIMAL_THEME.colors.ink} strokeWidth="6" strokeLinecap="round" strokeDasharray="480" strokeDashoffset={480 * (1 - draw)} />
        <circle cx="685" cy="815" r={13 * draw * pulse} fill={MINIMAL_THEME.colors.hero} />
      </svg>
    </SceneWrap>
  );
};

// 15. Save Bookmark Card
const Scene15SaveBookmark: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: MINIMAL_THEME.spring.snappy });

  return (
    <SceneWrap durationInFrames={dur}>
      <div style={{ position: "absolute", top: 490, left: 80, right: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 38, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1])})` }}>
        <svg width="180" height="220" viewBox="0 0 180 220">
          <path
            d="M30,20 H150 V200 L90,152 L30,200 Z"
            fill={MINIMAL_THEME.colors.heroSoft}
            stroke={MINIMAL_THEME.colors.hero}
            strokeWidth="8"
            strokeLinejoin="round"
          />
        </svg>
        <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 66, color: MINIMAL_THEME.colors.ink, textAlign: "center" }}>
          Videoni saqlab qo‘ying
        </div>
      </div>
    </SceneWrap>
  );
};

// 16. Comment CTA Final Hold (stays completely still for final ~1.2s)
const Scene16CommentCta: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardP = spring({ frame, fps, config: MINIMAL_THEME.spring.smooth });
  const pillP = spring({ frame: Math.max(0, frame - 14), fps, config: MINIMAL_THEME.spring.snappy });

  return (
    <SceneWrap durationInFrames={dur} noExit>
      <div
        style={{
          position: "absolute",
          top: 520,
          left: 80,
          right: 80,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 36,
        }}
      >
        <div
          style={{
            opacity: cardP,
            transform: `translateY(${interpolate(cardP, [0, 1], [28, 0])}px) scale(${interpolate(cardP, [0, 1], [0.94, 1])})`,
            backgroundColor: MINIMAL_THEME.colors.bg,
            border: `3px solid ${MINIMAL_THEME.colors.ink}`,
            borderRadius: 32,
            padding: "48px 44px",
            boxShadow: "0 24px 54px rgba(20, 20, 19, 0.08)",
            textAlign: "center",
            width: "100%",
          }}
        >
          <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 30, fontWeight: 700, letterSpacing: "0.08em", color: MINIMAL_THEME.colors.muted }}>
            BUGUNGI QADAM
          </div>
          <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 58, lineHeight: 1.15, color: MINIMAL_THEME.colors.ink, marginTop: 18 }}>
            Boshlaydigan bitta odatingizni
          </div>
          <div style={{ fontFamily: MINIMAL_THEME.fonts.serif, fontStyle: "italic", fontSize: 58, color: MINIMAL_THEME.colors.hero, marginTop: 8 }}>
            kommentga yozing
          </div>
        </div>

        <div
          style={{
            opacity: pillP,
            transform: `translateY(${interpolate(pillP, [0, 1], [18, 0])}px)`,
            display: "flex",
            gap: 20,
          }}
        >
          <div style={{ padding: "18px 34px", borderRadius: 999, border: `2px solid ${MINIMAL_THEME.colors.ink}`, fontFamily: MINIMAL_THEME.fonts.display, fontSize: 28, color: MINIMAL_THEME.colors.ink }}>
            SAQLASH
          </div>
          <div style={{ padding: "18px 34px", borderRadius: 999, backgroundColor: MINIMAL_THEME.colors.ink, fontFamily: MINIMAL_THEME.fonts.display, fontSize: 28, color: MINIMAL_THEME.colors.bg }}>
            KOMMENT ↓
          </div>
        </div>
      </div>
    </SceneWrap>
  );
};

export const MinimalLine16Scenes: React.FC<ScenesProps> = ({ scenes, speechEnvelope }) => {
  const frame = useCurrentFrame();
  const vocalEnergy = speechEnvelope?.[frame] ?? 0;

  return (
    <>
      {scenes.map((sc) => (
        <Sequence key={sc.id} from={sc.startFrame} durationInFrames={Math.max(1, sc.durationFrames)}>
          {sc.id === "s01_shock_90" && <Scene01Shock90 dur={sc.durationFrames} />}
          {sc.id === "s02_day20_wall" && <Scene02Day20Wall dur={sc.durationFrames} />}
          {sc.id === "s03_micro_1pct" && <Scene03Micro1Pct dur={sc.durationFrames} />}
          {sc.id === "s04_week1_zero" && <Scene04Week1Zero dur={sc.durationFrames} />}
          {sc.id === "s05_week2_gap" && <Scene05Week2Gap dur={sc.durationFrames} />}
          {sc.id === "s06_brain_linear" && <Scene06BrainLinear dur={sc.durationFrames} />}
          {sc.id === "s07_no_add_slash" && <Scene07NoAddSlash dur={sc.durationFrames} />}
          {sc.id === "s08_multiply_bars" && <Scene08MultiplyBars dur={sc.durationFrames} />}
          {sc.id === "s09_day22_curve" && <Scene09Day22Curve dur={sc.durationFrames} />}
          {sc.id === "s10_turning_vertex" && <Scene10TurningVertex dur={sc.durationFrames} />}
          {sc.id === "s11_climb_counter" && <Scene11ClimbCounter dur={sc.durationFrames} />}
          {sc.id === "s12_peak_37x" && <Scene12Peak37x dur={sc.durationFrames} />}
          {sc.id === "s13_decay_zero" && <Scene13DecayZero dur={sc.durationFrames} />}
          {sc.id === "s14_circle_hold" && <Scene14CircleHold dur={sc.durationFrames} vocalEnergy={vocalEnergy} />}
          {sc.id === "s15_save_bookmark" && <Scene15SaveBookmark dur={sc.durationFrames} />}
          {sc.id === "s16_comment_cta" && <Scene16CommentCta dur={sc.durationFrames} />}
        </Sequence>
      ))}
    </>
  );
};
