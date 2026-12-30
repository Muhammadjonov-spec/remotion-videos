import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MINIMAL_THEME } from "../theme";
import {
  BeatTiming,
  LineEntrance,
  WordReveal,
} from "./Primitives";

interface MinimalLineStageProps {
  beats: BeatTiming[];
  speechEnvelope?: number[] | undefined;
  ctaSubline?: string | undefined;
}

function getBeat(beats: BeatTiming[], id: string, fallbackStart: number, fallbackEnd: number) {
  return (
    beats.find((b) => b.id === id) ?? {
      id,
      text: "",
      startMs: (fallbackStart / 30) * 1000,
      speechEndMs: (fallbackEnd / 30) * 1000,
      endMs: (fallbackEnd / 30) * 1000,
      startFrame: fallbackStart,
      endFrame: fallbackEnd,
    }
  );
}

/**
 * Generates an exponential SVG path inside a coordinate box.
 */
function buildCurvePath(
  x0: number,
  y0: number,
  w: number,
  h: number,
  power: number,
  steps = 40
): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + t * w;
    const y = y0 - Math.pow(t, power) * h;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

function buildDecayPath(
  x0: number,
  y0: number,
  w: number,
  drop: number,
  steps = 32
): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + t * w;
    const y = y0 + (1 - Math.exp(-3.2 * t)) * drop;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

/**
 * Continuous 08 Minimal Line Stage across all 6 beats.
 * Every motion uses frame-driven spring() or clamped eased interpolate().
 */
export const MinimalLineStage: React.FC<MinimalLineStageProps> = ({
  beats,
  speechEnvelope,
  ctaSubline = "Charchagan kuningizda qayta ko‘rasiz",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Vocal energy (0..1) from speaker intonation/emphasis to drive subtle dot breathing
  const vPrev = speechEnvelope?.[Math.max(0, frame - 1)] ?? 0;
  const vCurr = speechEnvelope?.[frame] ?? 0;
  const vNext = speechEnvelope?.[frame + 1] ?? vCurr;
  const vocalEnergy = (vPrev + vCurr * 2 + vNext) / 4;

  const bHook = getBeat(beats, "hook", 9, 320);
  const bTrap = getBeat(beats, "trap", 320, 620);
  const bMech = getBeat(beats, "mechanism", 620, 940);
  const bTurn = getBeat(beats, "turning", 940, 1180);
  const bPayoff = getBeat(beats, "payoff", 1180, 1520);
  const bCta = getBeat(beats, "cta", 1520, 1800);

  // Determine beat visibility windows with crisp 10-frame crossfade-free handoffs
  const activeOpacity = (start: number, end: number, isLast = false) => {
    const fadeIn = interpolate(frame, [start, start + 12], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MINIMAL_THEME.ease.out,
    });
    if (isLast) return fadeIn;
    const fadeOut = interpolate(frame, [end - 10, end], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MINIMAL_THEME.ease.in,
    });
    return fadeIn * fadeOut;
  };

  // Subtle breathing only when holding (>2s beats), modulated gently by vocal intonation when present
  const dotPulse = 1 + Math.sin(frame / 18) * 0.06 + vocalEnergy * 0.14;

  // ---------------- BEAT 1: HOOK ----------------
  const hookOp = activeOpacity(0, bTrap.startFrame);
  const hookDotSpring = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: MINIMAL_THEME.spring.snappy,
  });
  const hookLineProgress = interpolate(frame, [10, bTrap.startFrame - 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MINIMAL_THEME.ease.out,
  });
  const hookEndX = 140 + hookLineProgress * 760;

  // ---------------- BEAT 2: TRAP ----------------
  const trapOp = activeOpacity(bTrap.startFrame, bMech.startFrame);
  const trapT = interpolate(
    frame,
    [bTrap.startFrame + 8, bTrap.startFrame + 130],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MINIMAL_THEME.ease.out,
    }
  );
  const trapDropP = spring({
    frame: Math.max(0, frame - (bTrap.startFrame + 85)),
    fps,
    config: MINIMAL_THEME.spring.snappy,
  });

  // ---------------- BEAT 3: MECHANISM ----------------
  const mechOp = activeOpacity(bMech.startFrame, bTurn.startFrame);
  const barFactors = [1, 1.18, 1.4, 1.66, 1.98, 2.36, 2.82];

  // ---------------- BEAT 4: TURNING POINT ----------------
  const turnOp = activeOpacity(bTurn.startFrame, bPayoff.startFrame);
  const turnCurveDraw = interpolate(
    frame,
    [bTurn.startFrame + 10, bTurn.startFrame + 110],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MINIMAL_THEME.ease.inOut,
    }
  );
  const turnHeroDot = spring({
    frame: Math.max(0, frame - (bTurn.startFrame + 56)),
    fps,
    config: { damping: 12, stiffness: 190, mass: 0.55 },
  });
  const turnRipple = interpolate(
    frame,
    [bTurn.startFrame + 56, bTurn.startFrame + 112],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MINIMAL_THEME.ease.out,
    }
  );

  // ---------------- BEAT 5: PAYOFF (37.78x) ----------------
  const payoffOp = activeOpacity(bPayoff.startFrame, bCta.startFrame);
  const payoffGrowthDraw = interpolate(
    frame,
    [bPayoff.startFrame + 12, bPayoff.startFrame + 125],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MINIMAL_THEME.ease.inOut,
    }
  );
  const payoffDecayDraw = interpolate(
    frame,
    [bPayoff.startFrame + 95, bPayoff.startFrame + 175],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MINIMAL_THEME.ease.out,
    }
  );
  const counterVal = interpolate(payoffGrowthDraw, [0, 1], [1.0, 37.78], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const payoffPath = buildCurvePath(150, 1140, 760, 480, 3.3, 44);
  const decayPath = buildDecayPath(150, 1140, 760, 155, 32);

  // ---------------- BEAT 6: CTA ----------------
  const ctaOp = activeOpacity(bCta.startFrame, bCta.endFrame, true);
  const ctaCircleDraw = interpolate(
    frame,
    [bCta.startFrame + 14, bCta.startFrame + 64],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MINIMAL_THEME.ease.out,
    }
  );
  const ctaBadgeSpring = spring({
    frame: Math.max(0, frame - (bCta.startFrame + 60)),
    fps,
    config: MINIMAL_THEME.spring.smooth,
  });

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {/* ==================== BEAT 1: HOOK ==================== */}
      {hookOp > 0.005 && (
        <div style={{ position: "absolute", inset: 0, opacity: hookOp }}>
          <div
            style={{
              position: "absolute",
              top: 260,
              left: 76,
              right: 76,
              textAlign: "center",
            }}
          >
            <WordReveal
              text="1% farq nega ko‘rinmaydi?"
              delay={4}
              staggerFrames={4}
              highlightWord="ko‘rinmaydi"
              style={{
                fontFamily: MINIMAL_THEME.fonts.display,
                fontSize: 78,
                lineHeight: 1.08,
                letterSpacing: "-0.025em",
                color: MINIMAL_THEME.colors.ink,
              }}
            />
            <LineEntrance delay={28} yFrom={20} style={{ marginTop: 28 }}>
              <div
                style={{
                  fontFamily: MINIMAL_THEME.fonts.body,
                  fontSize: 34,
                  color: MINIMAL_THEME.colors.muted,
                  lineHeight: 1.4,
                }}
              >
                Bugun atigi <strong style={{ color: MINIMAL_THEME.colors.ink }}>10 daqiqa</strong> — ertasi kuni esa hech narsa o‘zgarmagandek.
              </div>
            </LineEntrance>
          </div>

          <svg
            width="1080"
            height="1920"
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0 }}
          >
            {/* Minimal reference ticks */}
            {[0, 1, 2, 3].map((idx) => {
              const tx = 140 + idx * 250;
              const tickOp = interpolate(
                hookLineProgress,
                [idx * 0.28, idx * 0.28 + 0.08],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              return (
                <g key={idx} opacity={tickOp}>
                  <line
                    x1={tx}
                    y1="1010"
                    x2={tx}
                    y2="1050"
                    stroke={MINIMAL_THEME.colors.faint}
                    strokeWidth="2.5"
                  />
                  <text
                    x={tx}
                    y="1095"
                    textAnchor="middle"
                    fill={MINIMAL_THEME.colors.muted}
                    fontFamily={MINIMAL_THEME.fonts.body}
                    fontSize="26"
                    fontWeight="700"
                  >
                    {idx === 0 ? "1-kun" : `${idx + 1}-kun`}
                  </text>
                </g>
              );
            })}

            {/* Continuous flat-looking hairline */}
            <line
              x1="140"
              y1="1028"
              x2={hookEndX}
              y2={1028 - hookLineProgress * 14}
              stroke={MINIMAL_THEME.colors.ink}
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Starting anchor dot */}
            <circle
              cx="140"
              cy="1028"
              r={10 * hookDotSpring}
              fill={MINIMAL_THEME.colors.ink}
            />

            {/* Leading active dot (hero color ONLY on this single point) */}
            <circle
              cx={hookEndX}
              cy={1028 - hookLineProgress * 14}
              r={18 * hookDotSpring * dotPulse}
              fill={MINIMAL_THEME.colors.heroSoft}
            />
            <circle
              cx={hookEndX}
              cy={1028 - hookLineProgress * 14}
              r={10 * hookDotSpring}
              fill={MINIMAL_THEME.colors.hero}
            />

            {/* Tiny +1% tag tracking the dot */}
            <text
              x={Math.min(860, hookEndX)}
              y={985 - hookLineProgress * 14}
              textAnchor="middle"
              fill={MINIMAL_THEME.colors.ink}
              fontFamily={MINIMAL_THEME.fonts.display}
              fontSize="32"
              opacity={hookDotSpring}
            >
              +1%
            </text>
          </svg>
        </div>
      )}

      {/* ==================== BEAT 2: TRAP (VALLEY) ==================== */}
      {trapOp > 0.005 && (
        <div style={{ position: "absolute", inset: 0, opacity: trapOp }}>
          <div
            style={{
              position: "absolute",
              top: 250,
              left: 76,
              right: 76,
              textAlign: "center",
            }}
          >
            <WordReveal
              text="Nega ko‘pchilik 20-kunda to‘xtaydi?"
              delay={bTrap.startFrame + 2}
              staggerFrames={3}
              highlightWord="to‘xtaydi"
              highlightColor={MINIMAL_THEME.colors.ink}
              style={{
                fontFamily: MINIMAL_THEME.fonts.display,
                fontSize: 72,
                lineHeight: 1.08,
                letterSpacing: "-0.025em",
                color: MINIMAL_THEME.colors.ink,
              }}
            />
          </div>

          <svg
            width="1080"
            height="1920"
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0 }}
          >
            {/* Axis baseline */}
            <line
              x1="140"
              y1="1120"
              x2="920"
              y2="1120"
              stroke={MINIMAL_THEME.colors.faint}
              strokeWidth="2.5"
            />
            {[
              { x: 140, label: "1-kun" },
              { x: 390, label: "7-kun" },
              { x: 650, label: "14-kun" },
              { x: 890, label: "20-kun" },
            ].map((m, i) => (
              <g key={i}>
                <line
                  x1={m.x}
                  y1="1110"
                  x2={m.x}
                  y2="1130"
                  stroke={MINIMAL_THEME.colors.muted}
                  strokeWidth="2.5"
                />
                <text
                  x={m.x}
                  y="1172"
                  textAnchor="middle"
                  fill={MINIMAL_THEME.colors.muted}
                  fontFamily={MINIMAL_THEME.fonts.body}
                  fontSize="26"
                  fontWeight="700"
                >
                  {m.label}
                </text>
              </g>
            ))}

            {/* Expected linear dashed line */}
            <line
              x1="140"
              y1="1120"
              x2={140 + trapT * 750}
              y2={1120 - trapT * 390}
              stroke={MINIMAL_THEME.colors.muted}
              strokeWidth="3.5"
              strokeDasharray="10 10"
            />
            <text
              x="755"
              y="712"
              textAnchor="middle"
              fill={MINIMAL_THEME.colors.muted}
              fontFamily={MINIMAL_THEME.fonts.body}
              fontSize="28"
              fontWeight="700"
              opacity={interpolate(trapT, [0.45, 0.75], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            >
              Kutilgan chiziq
            </text>

            {/* Actual flat/slow curve hugging bottom */}
            <path
              d={`M140,1120 Q500,1110 890,1030`}
              fill="none"
              stroke={MINIMAL_THEME.colors.ink}
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeDasharray="800"
              strokeDashoffset={800 * (1 - trapT)}
            />

            {/* Gap label inside Valley of Disappointment */}
            <g
              opacity={interpolate(trapT, [0.55, 0.85], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            >
              <line
                x1="650"
                y1="865"
                x2="650"
                y2="1080"
                stroke={MINIMAL_THEME.colors.faint}
                strokeWidth="2"
                strokeDasharray="5 5"
              />
              <text
                x="650"
                y="975"
                textAnchor="middle"
                fill={MINIMAL_THEME.colors.inkSoft}
                fontFamily={MINIMAL_THEME.fonts.serif}
                fontStyle="italic"
                fontSize="34"
              >
                Ko‘rinmas zona
              </text>
            </g>

            {/* Drop-off quit branch at ~day 18 */}
            <g opacity={trapDropP}>
              <path
                d="M780,1060 Q825,1120 840,1205"
                fill="none"
                stroke={MINIMAL_THEME.colors.hero}
                strokeWidth="4"
                strokeDasharray="7 7"
              />
              <circle cx="840" cy="1210" r="10" fill={MINIMAL_THEME.colors.hero} />
              <text
                x="780"
                y="1265"
                textAnchor="middle"
                fill={MINIMAL_THEME.colors.hero}
                fontFamily={MINIMAL_THEME.fonts.display}
                fontSize="30"
              >
                90% shu yerda to‘xtaydi
              </text>
            </g>
          </svg>
        </div>
      )}

      {/* ==================== BEAT 3: MECHANISM ==================== */}
      {mechOp > 0.005 && (
        <div style={{ position: "absolute", inset: 0, opacity: mechOp }}>
          <div
            style={{
              position: "absolute",
              top: 240,
              left: 76,
              right: 76,
              textAlign: "center",
            }}
          >
            <WordReveal
              text="Qadamlar qo‘shilmaydi — ular ko‘payadi"
              delay={bMech.startFrame + 2}
              staggerFrames={3}
              highlightWord="ko‘payadi"
              highlightColor={MINIMAL_THEME.colors.ink}
              style={{
                fontFamily: MINIMAL_THEME.fonts.display,
                fontSize: 70,
                lineHeight: 1.08,
                letterSpacing: "-0.025em",
                color: MINIMAL_THEME.colors.ink,
              }}
            />
          </div>

          <svg
            width="1080"
            height="1920"
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0 }}
          >
            {/* Baseline connecting across stage */}
            <line
              x1="130"
              y1="1080"
              x2="950"
              y2="1080"
              stroke={MINIMAL_THEME.colors.ink}
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Compounding vertical hairline columns with staggered spring pop */}
            {barFactors.map((factor, idx) => {
              const barStart = bMech.startFrame + 16 + idx * 14;
              const p =
                frame >= barStart
                  ? spring({
                      frame: frame - barStart,
                      fps,
                      config: MINIMAL_THEME.spring.snappy,
                    })
                  : 0;
              const x = 185 + idx * 116;
              const targetH = factor * 135;
              const curH = p * targetH;
              const isLast = idx === barFactors.length - 1;
              const strokeCol = isLast
                ? MINIMAL_THEME.colors.hero
                : MINIMAL_THEME.colors.ink;

              return (
                <g key={idx}>
                  <line
                    x1={x}
                    y1="1080"
                    x2={x}
                    y2={1080 - curH}
                    stroke={strokeCol}
                    strokeWidth={isLast ? "6" : "4"}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={x}
                    cy={1080 - curH}
                    r={isLast ? 11 * p : 7 * p}
                    fill={strokeCol}
                  />
                  {idx < barFactors.length - 1 && (
                    <path
                      d={`M${x},${1080 - curH} Q${x + 58},${1080 - curH - 42} ${x + 116},${1080 - barFactors[idx + 1]! * 135 * p}`}
                      fill="none"
                      stroke={MINIMAL_THEME.colors.faint}
                      strokeWidth="2.5"
                      opacity={p}
                    />
                  )}
                  <text
                    x={x}
                    y="1128"
                    textAnchor="middle"
                    fill={isLast ? MINIMAL_THEME.colors.hero : MINIMAL_THEME.colors.muted}
                    fontFamily={MINIMAL_THEME.fonts.body}
                    fontSize="24"
                    fontWeight="700"
                    opacity={p}
                  >
                    ×1.01
                  </text>
                </g>
              );
            })}

            {/* Minimal formula contrast below baseline */}
            <g
              opacity={interpolate(
                frame,
                [bMech.startFrame + 95, bMech.startFrame + 125],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              )}
            >
              <text
                x="540"
                y="1218"
                textAnchor="middle"
                fill={MINIMAL_THEME.colors.muted}
                fontFamily={MINIMAL_THEME.fonts.body}
                fontSize="32"
                fontWeight="700"
                textDecoration="line-through"
              >
                1 + 1 + 1 = chiziqli
              </text>
              <text
                x="540"
                y="1285"
                textAnchor="middle"
                fill={MINIMAL_THEME.colors.ink}
                fontFamily={MINIMAL_THEME.fonts.display}
                fontSize="40"
              >
                1.01 × 1.01 × 1.01 = ildiz otadi
              </text>
            </g>
          </svg>
        </div>
      )}

      {/* ==================== BEAT 4: TURNING POINT ==================== */}
      {turnOp > 0.005 && (
        <div style={{ position: "absolute", inset: 0, opacity: turnOp }}>
          <div
            style={{
              position: "absolute",
              top: 250,
              left: 76,
              right: 76,
              textAlign: "center",
            }}
          >
            <WordReveal
              text="22-kun: burilish nuqtasi"
              delay={bTurn.startFrame + 2}
              staggerFrames={4}
              highlightWord="burilish"
              highlightColor={MINIMAL_THEME.colors.ink}
              style={{
                fontFamily: MINIMAL_THEME.fonts.display,
                fontSize: 74,
                lineHeight: 1.08,
                letterSpacing: "-0.025em",
                color: MINIMAL_THEME.colors.ink,
              }}
            />
            <LineEntrance
              delay={bTurn.startFrame + 28}
              yFrom={18}
              style={{ marginTop: 24 }}
            >
              <div
                style={{
                  fontFamily: MINIMAL_THEME.fonts.body,
                  fontSize: 34,
                  color: MINIMAL_THEME.colors.muted,
                }}
              >
                Kechagi mehnat endi bugungi kuchingizni itaradi
              </div>
            </LineEntrance>
          </div>

          <svg
            width="1080"
            height="1920"
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0 }}
          >
            {/* Subtle horizontal reference */}
            <line
              x1="130"
              y1="1080"
              x2="950"
              y2="1080"
              stroke={MINIMAL_THEME.colors.faint}
              strokeWidth="2.5"
              strokeDasharray="6 6"
            />

            {/* Inflection curve bending upward */}
            <path
              d="M130,1076 C360,1076 470,1072 540,1045 C650,1000 770,840 920,590"
              fill="none"
              stroke={MINIMAL_THEME.colors.ink}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="1050"
              strokeDashoffset={1050 * (1 - turnCurveDraw)}
            />

            {/* Ripple ring around the single turning point dot (540, 1045) */}
            {turnHeroDot > 0.01 && (
              <g>
                <circle
                  cx="540"
                  cy="1045"
                  r={18 + turnRipple * 85}
                  fill="none"
                  stroke={MINIMAL_THEME.colors.hero}
                  strokeWidth="3"
                  opacity={1 - turnRipple}
                />
                <circle
                  cx="540"
                  cy="1045"
                  r={28 * turnHeroDot * dotPulse}
                  fill={MINIMAL_THEME.colors.heroSoft}
                />
                <circle
                  cx="540"
                  cy="1045"
                  r={14 * turnHeroDot}
                  fill={MINIMAL_THEME.colors.hero}
                />
                <line
                  x1="540"
                  y1="1070"
                  x2="540"
                  y2="1148"
                  stroke={MINIMAL_THEME.colors.hero}
                  strokeWidth="2.5"
                />
                <text
                  x="540"
                  y="1192"
                  textAnchor="middle"
                  fill={MINIMAL_THEME.colors.hero}
                  fontFamily={MINIMAL_THEME.fonts.display}
                  fontSize="30"
                >
                  22-KUN
                </text>
              </g>
            )}
          </svg>
        </div>
      )}

      {/* ==================== BEAT 5: PAYOFF (37.78x) ==================== */}
      {payoffOp > 0.005 && (
        <div style={{ position: "absolute", inset: 0, opacity: payoffOp }}>
          <div
            style={{
              position: "absolute",
              top: 230,
              left: 76,
              right: 76,
              textAlign: "center",
            }}
          >
            <LineEntrance delay={bPayoff.startFrame + 4} yFrom={26}>
              <div
                style={{
                  fontFamily: MINIMAL_THEME.fonts.body,
                  fontSize: 32,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: MINIMAL_THEME.colors.muted,
                  textTransform: "uppercase",
                }}
              >
                365 kunlik natija
              </div>
            </LineEntrance>

            {/* Hero tabular-nums counter (ONLY hero-colored element in frame) */}
            <div
              style={{
                marginTop: 14,
                fontFamily: MINIMAL_THEME.fonts.display,
                fontSize: 132,
                lineHeight: 1.0,
                fontVariantNumeric: "tabular-nums",
                color: MINIMAL_THEME.colors.hero,
                letterSpacing: "-0.03em",
              }}
            >
              {counterVal.toFixed(2)}×
            </div>

            <LineEntrance
              delay={bPayoff.startFrame + 24}
              yFrom={16}
              style={{ marginTop: 10 }}
            >
              <div
                style={{
                  fontFamily: MINIMAL_THEME.fonts.serif,
                  fontStyle: "italic",
                  fontSize: 38,
                  color: MINIMAL_THEME.colors.ink,
                }}
              >
                1.01³⁶⁵ = 37.78 barobar kuchliroq
              </div>
            </LineEntrance>
          </div>

          <svg
            width="1080"
            height="1920"
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0 }}
          >
            {/* Coordinate frame */}
            <line
              x1="150"
              y1="620"
              x2="150"
              y2="1320"
              stroke={MINIMAL_THEME.colors.faint}
              strokeWidth="2.5"
            />
            <line
              x1="150"
              y1="1140"
              x2="925"
              y2="1140"
              stroke={MINIMAL_THEME.colors.faint}
              strokeWidth="2.5"
            />

            {/* Positive soaring curve: 1.01^365 */}
            <path
              d={payoffPath}
              fill="none"
              stroke={MINIMAL_THEME.colors.ink}
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeDasharray="1150"
              strokeDashoffset={1150 * (1 - payoffGrowthDraw)}
            />

            {/* Negative decay curve: 0.99^365 revealed cleanly left-to-right */}
            <defs>
              <clipPath id="decayRevealClip">
                <rect
                  x="150"
                  y="1120"
                  width={Math.max(0, payoffDecayDraw * 775)}
                  height="240"
                />
              </clipPath>
            </defs>
            <path
              d={decayPath}
              fill="none"
              stroke={MINIMAL_THEME.colors.muted}
              strokeWidth="4"
              strokeDasharray="9 9"
              clipPath="url(#decayRevealClip)"
              opacity={payoffDecayDraw > 0.01 ? 1 : 0}
            />

            {/* Origin anchor */}
            <circle cx="150" cy="1140" r="9" fill={MINIMAL_THEME.colors.ink} />

            {/* Top endpoint marker */}
            <g
              opacity={interpolate(payoffGrowthDraw, [0.88, 1], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            >
              <circle
                cx="910"
                cy="660"
                r={12 * dotPulse}
                fill={MINIMAL_THEME.colors.ink}
              />
              <circle
                cx="910"
                cy="660"
                r={22 * dotPulse}
                fill="none"
                stroke={MINIMAL_THEME.colors.ink}
                strokeWidth="2"
                opacity={0.35}
              />
              <text
                x="895"
                y="625"
                textAnchor="end"
                fill={MINIMAL_THEME.colors.ink}
                fontFamily={MINIMAL_THEME.fonts.display}
                fontSize="34"
              >
                +1% / kun → 37.78×
              </text>
            </g>

            {/* Bottom endpoint marker */}
            <g
              opacity={interpolate(payoffDecayDraw, [0.75, 1], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            >
              <circle cx="910" cy="1289" r="8" fill={MINIMAL_THEME.colors.muted} />
              <text
                x="895"
                y="1340"
                textAnchor="end"
                fill={MINIMAL_THEME.colors.muted}
                fontFamily={MINIMAL_THEME.fonts.body}
                fontSize="28"
                fontWeight="700"
              >
                −1% / kun → 0.03× (nolga yaqin)
              </text>
            </g>
          </svg>
        </div>
      )}

      {/* ==================== BEAT 6: CTA ==================== */}
      {ctaOp > 0.005 && (
        <div style={{ position: "absolute", inset: 0, opacity: ctaOp }}>
          <svg
            width="1080"
            height="1920"
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0 }}
          >
            {/* Calm geometric enclosing circle drawn around the central insight */}
            <circle
              cx="540"
              cy="860"
              r="310"
              fill="none"
              stroke={MINIMAL_THEME.colors.ink}
              strokeWidth="3.5"
              strokeDasharray="1950"
              strokeDashoffset={1950 * (1 - ctaCircleDraw)}
              transform="rotate(-90 540 860)"
            />
            {/* Minimal upward arc inside circle */}
            <path
              d="M360,960 Q520,940 695,730"
              fill="none"
              stroke={MINIMAL_THEME.colors.ink}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="520"
              strokeDashoffset={520 * (1 - ctaCircleDraw)}
            />
            <circle
              cx="695"
              cy="730"
              r={12 * ctaCircleDraw}
              fill={MINIMAL_THEME.colors.hero}
            />
          </svg>

          <div
            style={{
              position: "absolute",
              top: 300,
              left: 84,
              right: 84,
              textAlign: "center",
            }}
          >
            <WordReveal
              text="Chiziq hali egilish bosqichida."
              delay={bCta.startFrame + 6}
              staggerFrames={4}
              highlightWord="egilish"
              style={{
                fontFamily: MINIMAL_THEME.fonts.display,
                fontSize: 66,
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
                color: MINIMAL_THEME.colors.ink,
              }}
            />
          </div>

          <div
            style={{
              position: "absolute",
              top: 1230,
              left: 84,
              right: 84,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 22,
              opacity: ctaBadgeSpring,
              transform: `translateY(${interpolate(ctaBadgeSpring, [0, 1], [24, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}px) scale(${interpolate(ctaBadgeSpring, [0, 1], [0.95, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })})`,
            }}
          >
            <div
              style={{
                padding: "20px 44px",
                borderRadius: 999,
                border: `2.5px solid ${MINIMAL_THEME.colors.ink}`,
                backgroundColor: MINIMAL_THEME.colors.bg,
                fontFamily: MINIMAL_THEME.fonts.display,
                fontSize: 34,
                letterSpacing: "0.06em",
                color: MINIMAL_THEME.colors.ink,
                boxShadow: "0 12px 32px rgba(20, 20, 19, 0.08)",
              }}
            >
              SAQLAB QO‘YING
            </div>
            <div
              style={{
                fontFamily: MINIMAL_THEME.fonts.body,
                fontSize: 28,
                color: MINIMAL_THEME.colors.muted,
                textAlign: "center",
              }}
            >
              {ctaSubline}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
