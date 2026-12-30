/**
 * src/remotion/components/MotionGraphics.tsx
 * 2D Kinetic SVG Motion Graphic Components for Vertical Reels (Micro 4.3)
 *
 * Implements:
 * - 1080x1920 viewBox scaling for 9:16 vertical Instagram Reels
 * - Remotion pure frame math (useCurrentFrame, interpolate)
 * - Animated numeric counter SVG
 * - Kinetic badge & circular progress arc
 * - Fully offline, zero external media requirement
 */

import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { CustomSceneRenderer } from "./CustomScenes";

export interface MotionGraphicsProps {
  sceneId?: number | undefined;
  title?: string | undefined;
  badgeText?: string | undefined;
  countTo?: number | undefined;
  progressPercent?: number | undefined;
  primaryColor?: string | undefined;
  accentColor?: string | undefined;
  textColor?: string | undefined;
  durationInFrames?: number | undefined;
}

/**
 * Animated 2D Kinetic SVG Motion Graphics Card
 */
export const MotionGraphics: React.FC<MotionGraphicsProps> = ({
  sceneId,
  title = "STATISTIKA",
  badgeText = "FAKT",
  countTo = 100,
  progressPercent = 85,
  primaryColor = "#00E5FF",
  accentColor = "#FFDD00",
  textColor = "#FFFFFF",
  durationInFrames = 90,
}) => {
  if (sceneId !== undefined) {
    return (
      <CustomSceneRenderer
        sceneId={sceneId}
        title={title}
        badgeText={badgeText}
        durationInFrames={durationInFrames}
      />
    );
  }
  const frame = useCurrentFrame();

  // Pure Remotion frame math animations
  const scale = interpolate(frame, [0, 15], [0.8, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.5)),
  });

  const opacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Animated counter
  const animatedNumber = Math.round(
    interpolate(frame, [10, 45], [0, countTo], {
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    })
  );

  // Animated progress arc
  const arcRadius = 160;
  const circumference = 2 * Math.PI * arcRadius;
  const targetOffset = circumference * (1 - progressPercent / 100);
  const strokeDashoffset = interpolate(frame, [15, 60], [circumference, targetOffset], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <svg
        viewBox="0 0 1080 1920"
        style={{
          width: "100%",
          height: "100%",
          transform: `scale(${scale})`,
          opacity,
        }}
      >
        <defs>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="15" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <linearGradient id="primaryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={primaryColor} />
            <stop offset="100%" stopColor={accentColor} />
          </linearGradient>
        </defs>

        {/* Center Kinetic Card Backdrop */}
        <rect
          x="140"
          y="660"
          width="800"
          height="600"
          rx="40"
          fill="#111827"
          fillOpacity="0.85"
          stroke={primaryColor}
          strokeWidth="4"
          filter="url(#glow)"
        />

        {/* Top Badge */}
        <rect
          x="440"
          y="690"
          width="200"
          height="56"
          rx="28"
          fill={accentColor}
        />
        <text
          x="540"
          y="728"
          fill="#000000"
          fontSize="26"
          fontWeight="900"
          fontFamily="Montserrat, sans-serif"
          textAnchor="middle"
        >
          {badgeText}
        </text>

        {/* Progress Arc Track & Animated Stroke */}
        <circle
          cx="540"
          cy="940"
          r={arcRadius}
          fill="none"
          stroke="#1F2937"
          strokeWidth="20"
        />
        <circle
          cx="540"
          cy="940"
          r={arcRadius}
          fill="none"
          stroke="url(#primaryGrad)"
          strokeWidth="20"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 540 940)"
        />

        {/* Kinetic Number Counter */}
        <text
          x="540"
          y="970"
          fill={textColor}
          fontSize="90"
          fontWeight="900"
          fontFamily="Montserrat, sans-serif"
          textAnchor="middle"
        >
          {animatedNumber}%
        </text>

        {/* Bottom Title Label */}
        <text
          x="540"
          y="1180"
          fill={textColor}
          fontSize="36"
          fontWeight="800"
          fontFamily="Inter, sans-serif"
          textAnchor="middle"
        >
          {title}
        </text>
      </svg>
    </div>
  );
};
