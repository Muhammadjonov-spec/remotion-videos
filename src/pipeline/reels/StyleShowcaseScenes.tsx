import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { StylePreset } from "../../dna/style-registry";
import { MINIMAL_THEME } from "../../minimal-line/theme";
import { sanitizeUzbek } from "../../minimal-line/components/Primitives";
import { getSpringConfig, StyledWordHeadline } from "./StyledBackdrop";
import { SceneWrap, SvgLayer, type StyledSceneItem } from "./StyledScenes";

/**
 * Draw one 30-degree isometric 3D cube centered at bottom-base (cx, cy) with height h.
 */
function IsoCube({
  cx,
  cy,
  rx,
  ry,
  h,
  topFill,
  leftFill,
  rightFill,
  strokeColor,
  opacity = 1,
}: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  h: number;
  topFill: string;
  leftFill: string;
  rightFill: string;
  strokeColor: string;
  opacity?: number;
}) {
  const topY = cy - h;
  const topPts = `${cx},${topY - ry} ${cx + rx},${topY} ${cx},${topY + ry} ${cx - rx},${topY}`;
  const leftPts = `${cx - rx},${topY} ${cx},${topY + ry} ${cx},${cy + ry} ${cx - rx},${cy}`;
  const rightPts = `${cx},${topY + ry} ${cx + rx},${topY} ${cx + rx},${cy} ${cx},${cy + ry}`;

  return (
    <g opacity={opacity}>
      <ellipse cx={cx} cy={cy + ry + 26} rx={rx * 0.95} ry={ry * 0.7} fill="rgba(49, 46, 129, 0.14)" />
      <polygon points={leftPts} fill={leftFill} stroke={strokeColor} strokeWidth="3.5" strokeLinejoin="round" />
      <polygon points={rightPts} fill={rightFill} stroke={strokeColor} strokeWidth="3.5" strokeLinejoin="round" />
      <polygon points={topPts} fill={topFill} stroke={strokeColor} strokeWidth="3.5" strokeLinejoin="round" />
    </g>
  );
}

/**
 * Render one 3D-shaded studded LEGO brick at (x, y).
 */
function LegoBrick({
  x,
  y,
  w,
  h,
  fill,
  shade,
  highlight,
  studs,
  label,
  opacity = 1,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  shade: string;
  highlight: string;
  studs: number;
  label?: string;
  opacity?: number;
}) {
  const studSpacing = w / studs;
  return (
    <g opacity={opacity}>
      {Array.from({ length: studs }).map((_, si) => {
        const sx = x + studSpacing * si + (studSpacing - 44) / 2;
        return (
          <g key={si}>
            <rect x={sx} y={y - 18} width="44" height="20" rx="5" fill={fill} stroke="#0F172A" strokeWidth="4" />
            <rect x={sx + 5} y={y - 15} width="12" height="12" rx="2" fill={highlight} opacity={0.65} />
          </g>
        );
      })}
      <rect x={x} y={y} width={w} height={h} rx="8" fill={fill} stroke="#0F172A" strokeWidth="4.5" />
      <rect x={x + 6} y={y + 6} width={w - 12} height="10" rx="3" fill={highlight} opacity={0.5} />
      <rect x={x + w - 22} y={y + 6} width="16" height={h - 12} rx="3" fill={shade} opacity={0.55} />
      {label && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 10}
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily={MINIMAL_THEME.fonts.display}
          fontSize="28"
          stroke="#0F172A"
          strokeWidth="1.2"
        >
          {label}
        </text>
      )}
    </g>
  );
}

/**
 * Render an authentic style-specific centerpiece composition for each preset 01..10.
 */
export const StyleShowcaseScene: React.FC<{
  sc: StyledSceneItem;
  style: StylePreset;
  vocalEnergy: number;
}> = ({ sc, style, vocalEnergy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = sc.durationFrames;
  const spCfg = getSpringConfig(style);
  const rawP = spring({ frame, fps, config: spCfg });
  const p = sc.index === 1 ? 0.92 + 0.08 * rawP : rawP;
  const easeP = interpolate(frame, [0, 32], [0.85, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MINIMAL_THEME.ease.out,
  });
  const pulse = 1 + vocalEnergy * 0.1 + Math.sin(frame / 10) * 0.03;

  switch (style.id) {
    /* 01 — GLOW SKETCH: Neon Oscilloscope & Neural PCB Circuit */
    case "01-glow-sketch": {
      const nodes = [
        { x: 210, y: 1120, r: 16, lbl: "INPUT" },
        { x: 410, y: 980, r: 18, lbl: "FILTER" },
        { x: 580, y: 840, r: 26, lbl: "CORE" },
        { x: 820, y: 690, r: 20, lbl: "OUTPUT" },
      ];
      return (
        <SceneWrap dur={dur} noExit={sc.index === 1}>
          <div style={{ position: "absolute", top: 245, left: 72, right: 72, textAlign: "center" }}>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 26, fontWeight: 700, letterSpacing: "0.14em", color: style.colors.hero }}>
              {sanitizeUzbek(sc.subtitle || "01 · NEURAL CIRCUIT")}
            </div>
            <StyledWordHeadline text={sc.title || "The hidden inflection point"} style={style} highlightWord={sc.highlightWord || "inflection"} fontSize={64} immediate />
          </div>
          <SvgLayer style={style}>
            {/* Blueprint auxiliary circuit traces */}
            <path d="M160,1210 H360 L440,1130 H890" fill="none" stroke="rgba(56,189,248,0.28)" strokeWidth="3" />
            <path d="M210,740 H460 L540,820" fill="none" stroke="rgba(56,189,248,0.28)" strokeWidth="3" />
            {/* Main glowing circuit signal path */}
            <path
              d="M210,1120 L340,1120 L410,980 L580,840 L710,840 L820,690"
              fill="none"
              stroke={style.colors.hero}
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Concentric telemetry target rings around CORE */}
            <circle cx="580" cy="840" r={72 * pulse} fill="none" stroke={style.colors.hero} strokeWidth="2.5" strokeDasharray="10 8" opacity={0.75} />
            <circle cx="580" cy="840" r="112" fill="none" stroke="rgba(56,189,248,0.3)" strokeWidth="2" />
            {nodes.map((n, i) => (
              <g key={i}>
                <circle cx={n.x} cy={n.y} r={n.r + 14} fill={style.colors.heroSoft} />
                <circle cx={n.x} cy={n.y} r={n.r} fill="#070911" stroke={style.colors.hero} strokeWidth="5" />
                <text x={n.x} y={n.y + n.r + 38} textAnchor="middle" fill={style.colors.ink} fontFamily={MINIMAL_THEME.fonts.body} fontSize="22" fontWeight="800">
                  {n.lbl}
                </text>
              </g>
            ))}
            {/* Glowing readout HUD card inside SVG */}
            <rect x="260" y="1245" width="560" height="92" rx="18" fill="rgba(15,23,42,0.9)" stroke={style.colors.hero} strokeWidth="2.5" />
            <text x="540" y="1302" textAnchor="middle" fill={style.colors.hero} fontFamily={MINIMAL_THEME.fonts.display} fontSize="34">
              {sanitizeUzbek(sc.statValue || "SIGNAL LOCKED // 99.4%")}
            </text>
          </SvgLayer>
        </SceneWrap>
      );
    }

    /* 02 — COMIC ART: Thick Ink Comic Panel, Tilted Yellow Starburst & Speech Bubble */
    case "02-comic-art": {
      const burstPts: string[] = [];
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI) / 8;
        const rad = i % 2 === 0 ? 148 : 104;
        burstPts.push(`${(770 + Math.cos(ang) * rad).toFixed(1)},${(670 + Math.sin(ang) * rad).toFixed(1)}`);
      }
      return (
        <SceneWrap dur={dur} noExit={sc.index === 1}>
          {/* Comic Top Banner */}
          <div style={{ position: "absolute", top: 235, left: 72, right: 72, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <div style={{ backgroundColor: "#FACC15", border: "5px solid #111111", boxShadow: "6px 6px 0px #111111", padding: "8px 26px", transform: "rotate(-1.5deg)", fontFamily: MINIMAL_THEME.fonts.display, fontSize: 28, color: "#111111" }}>
              {sanitizeUzbek(sc.subtitle || "02 · COMIC IMPACT")}
            </div>
            <StyledWordHeadline text={sc.title || "37.78× compound punch!"} style={style} highlightWord={sc.highlightWord || "37.78×"} fontSize={62} immediate />
          </div>

          <SvgLayer style={style}>
            {/* Main Comic Frame with hard shadow */}
            <rect x="122" y="542" width="848" height="630" rx="22" fill="#111111" />
            <rect x="108" y="528" width="848" height="630" rx="22" fill="#FFFFFF" stroke="#111111" strokeWidth="7" />

            {/* Diagonal comic split stripe */}
            <polygon points="112,1154 112,860 952,690 952,1154" fill="#FEF3C7" />

            {/* Bold Before vs Result Comic Bars */}
            <rect x="230" y="965" width="150" height="125" rx="8" fill="#E5E7EB" stroke="#111111" strokeWidth="6" />
            <text x="305" y="1040" textAnchor="middle" fill="#111111" fontFamily={MINIMAL_THEME.fonts.display} fontSize="34">1.0×</text>

            <rect x="468" y="698" width="175" height="404" rx="8" fill="#111111" />
            <rect x="456" y="686" width="175" height="404" rx="8" fill="#EF4444" stroke="#111111" strokeWidth="6" />
            <text x="543" y="905" textAnchor="middle" fill="#FFFFFF" fontFamily={MINIMAL_THEME.fonts.display} fontSize="42">37.8×</text>

            {/* Jagged Yellow Starburst Callout */}
            <polygon points={burstPts.join(" ")} fill="#FACC15" stroke="#111111" strokeWidth="6" strokeLinejoin="round" />
            <text x="770" y="665" textAnchor="middle" fill="#EF4444" fontFamily={MINIMAL_THEME.fonts.display} fontSize="44" transform="rotate(-8 770 665)">
              BAM!
            </text>
            <text x="770" y="710" textAnchor="middle" fill="#111111" fontFamily={MINIMAL_THEME.fonts.display} fontSize="26" transform="rotate(-8 770 710)">
              +1% DAILY
            </text>

            {/* Bottom Speech Bubble */}
            <rect x="190" y="1220" width="700" height="114" rx="26" fill="#FFFFFF" stroke="#111111" strokeWidth="6" />
            <polygon points="360,1222 410,1170 435,1222" fill="#FFFFFF" stroke="#111111" strokeWidth="6" strokeLinejoin="round" />
            <rect x="355" y="1216" width="90" height="14" fill="#FFFFFF" />
            <text x="540" y="1288" textAnchor="middle" fill="#111111" fontFamily={MINIMAL_THEME.fonts.display} fontSize="34">
              {sanitizeUzbek(sc.statValue || "SMALL HABITS HIT HARD!")}
            </text>
          </SvgLayer>
        </SceneWrap>
      );
    }

    /* 03 — LEGO STYLE: 3D-Shaded Modular Studded Brick Staircase */
    case "03-lego-style": {
      return (
        <SceneWrap dur={dur} noExit={sc.index === 1}>
          <div style={{ position: "absolute", top: 240, left: 72, right: 72, textAlign: "center" }}>
            <div style={{ display: "inline-block", backgroundColor: "#DC2626", color: "#FFFFFF", border: "4px solid #0F172A", boxShadow: "5px 5px 0 #0F172A", borderRadius: 10, padding: "8px 24px", fontFamily: MINIMAL_THEME.fonts.display, fontSize: 24, marginBottom: 14 }}>
              {sanitizeUzbek(sc.subtitle || "03 · MODULAR BRICKS")}
            </div>
            <StyledWordHeadline text={sc.title || "Every block locks the stack"} style={style} highlightWord={sc.highlightWord || "locks"} fontSize={62} immediate />
          </div>

          <SvgLayer style={style}>
            {/* Green LEGO baseplate platform */}
            <rect x="130" y="1210" width="820" height="58" rx="10" fill="#16A34A" stroke="#0F172A" strokeWidth="5" />
            {/* Stacked Columns of 3D Shaded Studded Bricks */}
            {/* Col 1: Blue */}
            <LegoBrick x={180} y={1108} w={175} h={100} fill="#2563EB" shade="#1D4ED8" highlight="#60A5FA" studs={2} label="DAY 1" />
            {/* Col 2: Yellow + Blue */}
            <LegoBrick x={410} y={1108} w={210} h={100} fill="#2563EB" shade="#1D4ED8" highlight="#60A5FA" studs={2} />
            <LegoBrick x={410} y={992} w={210} h={100} fill="#FACC15" shade="#CA8A04" highlight="#FEF08A" studs={2} label="×1.5" />
            {/* Col 3: Green + Yellow + Red + Top Red */}
            <LegoBrick x={680} y={1108} w={220} h={100} fill="#16A34A" shade="#15803D" highlight="#4ADE80" studs={2} />
            <LegoBrick x={680} y={992} w={220} h={100} fill="#FACC15" shade="#CA8A04" highlight="#FEF08A" studs={2} />
            <LegoBrick x={680} y={876} w={220} h={100} fill="#2563EB" shade="#1D4ED8" highlight="#60A5FA" studs={2} />
            <LegoBrick x={680} y={760} w={220} h={100} fill="#DC2626" shade="#991B1B" highlight="#F87171" studs={2} label="37.8×" />
            {/* Floating Snap Brick */}
            <g transform={`translate(0, ${Math.round(Math.sin(frame / 8) * 8)})`}>
              <LegoBrick x={680} y={596} w={220} h={84} fill="#DC2626" shade="#991B1B" highlight="#F87171" studs={2} label="+1%" />
            </g>
          </SvgLayer>
        </SceneWrap>
      );
    }

    /* 04 — PIXEL ART: 8-Bit Arcade Staircase, Pixel Sprites & Chunky XP Bar */
    case "04-pixel-art": {
      // 8x7 Pixel Heart bitmap
      const heartRows = ["01100110", "11111111", "11111111", "11111111", "01111110", "00111100", "00011000"];
      const px = 22;
      const steps = [1, 2, 3, 5, 7, 10];
      return (
        <SceneWrap dur={dur} noExit={sc.index === 1}>
          <div style={{ position: "absolute", top: 245, left: 72, right: 72, textAlign: "center" }}>
            <div style={{ display: "inline-block", border: "4px solid #22C55E", backgroundColor: "#0D1B1E", padding: "8px 24px", fontFamily: "monospace", fontSize: 28, fontWeight: 900, color: "#22C55E", letterSpacing: "0.1em", marginBottom: 14 }}>
              {sanitizeUzbek(sc.subtitle || "LVL 37 // +1% XP")}
            </div>
            <StyledWordHeadline text={sc.title || "Pixel-by-pixel level up"} style={style} highlightWord={sc.highlightWord || "level"} fontSize={60} immediate />
          </div>

          <SvgLayer style={style}>
            {/* Crisp Unsmoothed 8-bit Window */}
            <rect x="120" y="550" width="840" height="720" fill="#0B0F1A" stroke="#22C55E" strokeWidth="8" shapeRendering="crispEdges" />
            <rect x="120" y="550" width="840" height="68" fill="#22C55E" shapeRendering="crispEdges" />
            <text x="158" y="596" fill="#0B0F1A" fontFamily="monospace" fontSize="34" fontWeight="900">
              ARCADE_QUEST.EXE
            </text>

            {/* 8-bit Pixel Heart Sprite */}
            <g shapeRendering="crispEdges">
              {heartRows.map((row, ry) =>
                row.split("").map((cell, cx) =>
                  cell === "1" ? (
                    <rect key={`${ry}-${cx}`} x={200 + cx * px} y={670 + ry * px} width={px - 1} height={px - 1} fill="#EF4444" />
                  ) : null
                )
              )}
            </g>

            {/* 8-bit Pixel Coin / Star Score Badge */}
            <rect x="440" y="672" width="440" height="148" fill="#161B2E" stroke="#334155" strokeWidth="6" shapeRendering="crispEdges" />
            <text x="475" y="732" fill="#FACC15" fontFamily="monospace" fontSize="32" fontWeight="900">HIGH SCORE</text>
            <text x="475" y="794" fill="#F8FAFC" fontFamily="monospace" fontSize="56" fontWeight="900">37.78× WIN</text>

            {/* Blocky Pixel Staircase Chart */}
            <g shapeRendering="crispEdges">
              {steps.map((blocks, si) => {
                const bx = 200 + si * 114;
                return Array.from({ length: blocks }).map((_, bi) => {
                  const by = 1130 - bi * 30;
                  const isTop = si === steps.length - 1;
                  return (
                    <rect
                      key={`${si}-${bi}`}
                      x={bx}
                      y={by}
                      width="84"
                      height="24"
                      fill={isTop ? "#FACC15" : bi === blocks - 1 ? "#4ADE80" : "#22C55E"}
                    />
                  );
                });
              })}
            </g>

            {/* Bottom Segmented Pixel XP Bar */}
            <rect x="170" y="1188" width="740" height="44" fill="#1E293B" stroke="#F8FAFC" strokeWidth="5" shapeRendering="crispEdges" />
            {Array.from({ length: 10 }).map((_, xi) => (
              <rect
                key={xi}
                x={182 + xi * 72}
                y="1198"
                width="62"
                height="24"
                fill={xi < 9 ? "#22C55E" : "#FACC15"}
                shapeRendering="crispEdges"
              />
            ))}
          </SvgLayer>
        </SceneWrap>
      );
    }

    /* 05 — CHALKBOARD: Dusty Classroom Board & Hand-Drawn Chalk Diagram */
    case "05-chalkboard": {
      return (
        <SceneWrap dur={dur} noExit={sc.index === 1}>
          <div style={{ position: "absolute", top: 245, left: 72, right: 72, textAlign: "center" }}>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.serif, fontStyle: "italic", fontSize: 32, color: "#FACC15", marginBottom: 10 }}>
              {sanitizeUzbek(sc.subtitle || "Lesson 05 · Compounding Math")}
            </div>
            <StyledWordHeadline text={sc.title || "Day 22 flips the chalk curve"} style={style} highlightWord={sc.highlightWord || "Day"} fontSize={62} immediate />
          </div>

          <SvgLayer style={style}>
            {/* Hand-drawn sketchy chalk axes (double pass) */}
            <path d="M180,585 L184,1180 L905,1176" fill="none" stroke="#F5F2E8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M175,600 L179,1184 L896,1181" fill="none" stroke="rgba(245,242,232,0.4)" strokeWidth="4" strokeLinecap="round" />

            {/* Sketchy chalk hatch lines under curve */}
            {[290, 380, 470, 560, 650, 740, 820].map((hx, idx) => (
              <line key={idx} x1={hx} y1="1172" x2={hx - 35} y2={1140 - idx * idx * 12} stroke="rgba(250,204,21,0.38)" strokeWidth="3.5" strokeDasharray="10 8" />
            ))}

            {/* Rough Yellow Chalk Curve */}
            <path d="M185,1150 Q490,1130 620,975 T875,630" fill="none" stroke="#FACC15" strokeWidth="10" strokeLinecap="round" />

            {/* Chalk-Circled Equation Box */}
            <rect x="235" y="610" width="380" height="145" rx="22" fill="rgba(255,255,255,0.04)" stroke="#F5F2E8" strokeWidth="5.5" strokeDasharray="18 10" />
            <text x="425" y="675" textAnchor="middle" fill="#F5F2E8" fontFamily={MINIMAL_THEME.fonts.serif} fontStyle="italic" fontSize="42">
              1.01³⁶⁵ =
            </text>
            <text x="425" y="732" textAnchor="middle" fill="#FACC15" fontFamily={MINIMAL_THEME.fonts.display} fontSize="54">
              37.78×
            </text>

            {/* Chalk Arrow to Breakpoint */}
            <path d="M510,775 Q560,860 615,950" fill="none" stroke="#F5F2E8" strokeWidth="5" strokeDasharray="12 8" />
            <circle cx="620" cy="975" r="16" fill="#FACC15" />
            <text x="645" y="1028" fill="#FACC15" fontFamily={MINIMAL_THEME.fonts.display} fontSize="30">DAY 22</text>
          </SvgLayer>
        </SceneWrap>
      );
    }

    /* 06 — PS2 STYLE: Retro 2004 Wireframe Perspective Mesh + Telemetry Bars */
    case "06-ps2-style": {
      return (
        <SceneWrap dur={dur} noExit={sc.index === 1}>
          <div style={{ position: "absolute", top: 245, left: 72, right: 72, textAlign: "center" }}>
            <div style={{ display: "inline-block", borderLeft: "6px solid #F97316", backgroundColor: "rgba(249,115,22,0.12)", padding: "8px 24px", fontFamily: "monospace", fontSize: 24, fontWeight: 700, color: "#F97316", marginBottom: 14 }}>
              {sanitizeUzbek(sc.subtitle || "SYS // 06-PS2 // TELEMETRY")}
            </div>
            <StyledWordHeadline text={sc.title || "3D Wireframe Signal Lock"} style={style} highlightWord={sc.highlightWord || "Wireframe"} fontSize={60} immediate />
          </div>

          <SvgLayer style={style}>
            {/* Perspective Cyber Floor Horizon Grid */}
            <line x1="80" y1="1140" x2="1000" y2="1140" stroke="#F97316" strokeWidth="3" opacity={0.7} />
            <line x1="80" y1="1260" x2="1000" y2="1260" stroke="rgba(249,115,22,0.35)" strokeWidth="2" />
            {[160, 320, 540, 760, 920].map((gx, i) => (
              <line key={i} x1="540" y1="960" x2={gx} y2="1320" stroke="rgba(249,115,22,0.4)" strokeWidth="2" />
            ))}

            {/* Wireframe 3D Octahedron / Crystal Mesh */}
            <g stroke="#F97316" strokeWidth="4" fill="rgba(249,115,22,0.10)">
              <polygon points="540,560 760,820 540,910" />
              <polygon points="540,560 320,820 540,910" fill="rgba(249,115,22,0.22)" />
              <polygon points="320,820 540,910 540,1090" />
              <polygon points="760,820 540,910 540,1090" fill="rgba(249,115,22,0.18)" />
              <line x1="320" y1="820" x2="760" y2="820" strokeDasharray="8 6" />
            </g>

            {/* Telemetry Side HUD Diamond & Skewed Bar Readouts */}
            <polygon points="150,1200 185,1165 220,1200 185,1235" fill="#F97316" />
            <text x="245" y="1212" fill="#FFF7ED" fontFamily="monospace" fontSize="34" fontWeight="800">
              BUFFER: 3.20V READY
            </text>
            <rect x="245" y="1235" width="590" height="26" fill="rgba(255,255,255,0.12)" stroke="#F97316" strokeWidth="2.5" />
            <rect x="251" y="1241" width="440" height="14" fill="#F97316" />
          </SvgLayer>
        </SceneWrap>
      );
    }

    /* 07 — FLAT VECTOR: Modern SaaS Bento UI Dashboard Cards */
    case "07-flat-vector": {
      return (
        <SceneWrap dur={dur} noExit={sc.index === 1}>
          <div style={{ position: "absolute", top: 240, left: 72, right: 72, textAlign: "center" }}>
            <div style={{ display: "inline-block", backgroundColor: "#DBEAFE", color: "#1D4ED8", borderRadius: 999, padding: "8px 24px", fontFamily: MINIMAL_THEME.fonts.body, fontSize: 24, fontWeight: 800, marginBottom: 14 }}>
              {sanitizeUzbek(sc.subtitle || "07 · SAAS BENTO UI")}
            </div>
            <StyledWordHeadline text={sc.title || "Clean layered Bento metrics"} style={style} highlightWord={sc.highlightWord || "Bento"} fontSize={62} immediate />
          </div>

          <div style={{ position: "absolute", top: 530, left: 82, right: 82, display: "flex", flexDirection: "column", gap: 26, opacity: p }}>
            {/* Top 2 Bento Cards */}
            <div style={{ display: "flex", gap: 24 }}>
              <div style={{ flex: 1.15, backgroundColor: "#2563EB", borderRadius: 34, padding: "38px 34px", color: "#FFFFFF", boxShadow: "0 24px 48px rgba(37, 99, 235, 0.25)" }}>
                <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 22, fontWeight: 700, opacity: 0.85 }}>COMPOUND GAIN</div>
                <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 94, lineHeight: 1.0, marginTop: 14 }}>37.8×</div>
                <div style={{ display: "inline-block", marginTop: 18, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 999, padding: "8px 18px", fontFamily: MINIMAL_THEME.fonts.body, fontSize: 22, fontWeight: 700 }}>
                  +1% Daily Loop
                </div>
              </div>

              <div style={{ flex: 1, backgroundColor: "#FFFFFF", borderRadius: 34, padding: "34px 28px", border: "2px solid #E2E8F0", boxShadow: "0 18px 40px rgba(15, 23, 42, 0.06)", display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 22, fontWeight: 800, color: "#475569" }}>RETENTION</div>
                <svg width="160" height="160" viewBox="0 0 160 160">
                  <circle cx="80" cy="80" r="62" fill="none" stroke="#E2E8F0" strokeWidth="18" />
                  <circle cx="80" cy="80" r="62" fill="none" stroke="#10B981" strokeWidth="18" strokeDasharray="390" strokeDashoffset="52" strokeLinecap="round" transform="rotate(-90 80 80)" />
                  <text x="80" y="92" textAnchor="middle" fill="#0F172A" fontFamily={MINIMAL_THEME.fonts.display} fontSize="42">87%</text>
                </svg>
                <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 22, fontWeight: 700, color: "#10B981" }}>Verified</div>
              </div>
            </div>

            {/* Bottom Full-Width Trend Sparkline Card */}
            <div style={{ backgroundColor: "#FFFFFF", borderRadius: 34, padding: "34px 36px", border: "2px solid #E2E8F0", boxShadow: "0 18px 40px rgba(15, 23, 42, 0.06)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <div style={{ fontFamily: MINIMAL_THEME.fonts.display, fontSize: 32, color: "#0F172A" }}>Momentum Trajectory</div>
                <div style={{ backgroundColor: "#EEF2FF", color: "#4F46E5", padding: "8px 18px", borderRadius: 999, fontFamily: MINIMAL_THEME.fonts.body, fontSize: 22, fontWeight: 800 }}>DAY 0 → 365</div>
              </div>
              <svg width="840" height="220" viewBox="0 0 840 220" style={{ width: "100%", height: "auto" }}>
                <defs>
                  <linearGradient id="bentoFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path d="M20,195 C260,192 480,155 820,25 L820,210 L20,210 Z" fill="url(#bentoFill)" />
                <path d="M20,195 C260,192 480,155 820,25" fill="none" stroke="#2563EB" strokeWidth="8" strokeLinecap="round" />
                <circle cx="820" cy="25" r="14" fill="#2563EB" stroke="#FFFFFF" strokeWidth="5" />
              </svg>
            </div>
          </div>
        </SceneWrap>
      );
    }

    /* 08 — MINIMAL LINE: Warm Dotted Paper, Fine Ink Circle & One Terracotta Dot */
    case "08-minimal-line": {
      return (
        <SceneWrap dur={dur} noExit={sc.index === 1}>
          <div style={{ position: "absolute", top: 265, left: 76, right: 76, textAlign: "center" }}>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 24, fontWeight: 700, letterSpacing: "0.14em", color: style.colors.muted, marginBottom: 12 }}>
              {sanitizeUzbek(sc.subtitle || "08 · MINIMAL INK")}
            </div>
            <StyledWordHeadline text={sc.title || "Your curve is quietly bending"} style={style} highlightWord={sc.highlightWord || "bending"} fontSize={64} immediate />
          </div>
          <SvgLayer style={style}>
            <circle cx="540" cy="950" r="295" fill="none" stroke={style.colors.ink} strokeWidth="3.5" />
            <line x1="290" y1="1080" x2="790" y2="1080" stroke={style.colors.faint} strokeWidth="2.5" strokeDasharray="8 8" />
            <path d="M325,1074 Q545,1055 715,805" fill="none" stroke={style.colors.ink} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="715" cy="805" r={42 * pulse} fill={style.colors.heroSoft} />
            <circle cx="715" cy="805" r={16 * easeP} fill={style.colors.hero} />
          </SvgLayer>
        </SceneWrap>
      );
    }

    /* 09 — CGI MOTION: Dark Luxury Studio Sphere & Frosted Glass Plinth */
    case "09-cgi-motion": {
      return (
        <SceneWrap dur={dur} noExit={sc.index === 1}>
          <div style={{ position: "absolute", top: 245, left: 72, right: 72, textAlign: "center" }}>
            <div style={{ fontFamily: MINIMAL_THEME.fonts.body, fontSize: 24, fontWeight: 700, letterSpacing: "0.14em", color: "#F59E0B", marginBottom: 10 }}>
              {sanitizeUzbek(sc.subtitle || "09 · CGI STUDIO GLASS")}
            </div>
            <StyledWordHeadline text={sc.title || "Volumetric Depth & Specular Rim"} style={style} highlightWord={sc.highlightWord || "Specular"} fontSize={60} immediate />
          </div>

          <SvgLayer style={style}>
            <defs>
              <radialGradient id="cgiGoldSphere" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FEF3C7" />
                <stop offset="28%" stopColor="#F59E0B" />
                <stop offset="72%" stopColor="#78350F" />
                <stop offset="100%" stopColor="#1C0D02" />
              </radialGradient>
            </defs>

            {/* Orbital tilted metallic gold ring */}
            <ellipse cx="540" cy="795" rx="315" ry="96" fill="none" stroke="rgba(245,158,11,0.55)" strokeWidth="4" transform="rotate(-14 540 795)" />

            {/* Volumetric 3D Shaded Sphere */}
            <circle cx="540" cy="795" r={175 * easeP} fill="url(#cgiGoldSphere)" />
            <ellipse cx="485" cy="725" rx="46" ry="26" fill="rgba(255,255,255,0.45)" transform="rotate(-24 485 725)" />

            {/* Frosted Glassmorphic Studio Plinth */}
            <rect x="175" y="1035" width="730" height="225" rx="36" fill="rgba(255,255,255,0.06)" stroke="rgba(245,158,11,0.5)" strokeWidth="2.5" />
            <line x1="215" y1="1037" x2="865" y2="1037" stroke="rgba(255,255,255,0.55)" strokeWidth="2" />
            <text x="540" y="1132" textAnchor="middle" fill="#F59E0B" fontFamily={MINIMAL_THEME.fonts.display} fontSize="88">
              90% EXIT EARLY
            </text>
            <text x="540" y="1205" textAnchor="middle" fill="#CBD5E1" fontFamily={MINIMAL_THEME.fonts.body} fontSize="30" fontWeight="600">
              Before the volumetric breakthrough renders
            </text>
          </SvgLayer>
        </SceneWrap>
      );
    }

    /* 10 — EXPLAINER 3D: Extruded Isometric 3D Staircase & Floating Prism */
    case "10-explainer-3d": {
      return (
        <SceneWrap dur={dur} noExit={sc.index === 1}>
          <div style={{ position: "absolute", top: 245, left: 72, right: 72, textAlign: "center" }}>
            <div style={{ display: "inline-block", backgroundColor: "#E0E7FF", color: "#3730A3", borderRadius: 999, padding: "8px 24px", fontFamily: MINIMAL_THEME.fonts.body, fontSize: 24, fontWeight: 800, marginBottom: 12 }}>
              {sanitizeUzbek(sc.subtitle || "10 · ISOMETRIC 3D")}
            </div>
            <StyledWordHeadline text={sc.title || "Layered Isometric Growth"} style={style} highlightWord={sc.highlightWord || "Isometric"} fontSize={62} immediate />
          </div>

          <SvgLayer style={style}>
            {/* Diagonal isometric ground axis beam */}
            <line x1="170" y1="1260" x2="910" y2="960" stroke="rgba(79,70,229,0.22)" strokeWidth="6" strokeDasharray="12 10" />
            {/* 4 Ascending 30° Extruded Isometric 3D Columns */}
            <IsoCube cx={230} cy={1190} rx={78} ry={44} h={115} topFill="#E0E7FF" leftFill="#818CF8" rightFill="#4F46E5" strokeColor="#1E1B4B" />
            <IsoCube cx={435} cy={1125} rx={78} ry={44} h={210} topFill="#E0E7FF" leftFill="#818CF8" rightFill="#4F46E5" strokeColor="#1E1B4B" />
            <IsoCube cx={640} cy={1060} rx={78} ry={44} h={315} topFill="#C7D2FE" leftFill="#6366F1" rightFill="#3730A3" strokeColor="#1E1B4B" />
            <IsoCube cx={845} cy={995} rx={78} ry={44} h={430} topFill="#FEF08A" leftFill="#4F46E5" rightFill="#312E81" strokeColor="#1E1B4B" />

            {/* Floating Isometric Target Diamond above peak */}
            <g transform={`translate(0, ${Math.round(Math.sin(frame / 10) * 10)})`}>
              <IsoCube cx={845} cy={520} rx={48} ry={26} h={48} topFill="#FDE047" leftFill="#F59E0B" rightFill="#B45309" strokeColor="#1E1B4B" />
            </g>
          </SvgLayer>
        </SceneWrap>
      );
    }

    default:
      return null;
  }
};
