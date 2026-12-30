import { Easing } from "remotion";

export const MINIMAL_THEME = {
  colors: {
    bg: "#F7F4EE",
    bgWarm: "#EFEAE0",
    ink: "#141413",
    inkSoft: "#3E3C38",
    muted: "#7A756D",
    faint: "#D8D2C7",
    hero: "#E14B32",
    heroSoft: "rgba(225, 75, 50, 0.14)",
  },
  fonts: {
    display: "MinimalMontserrat, Montserrat, sans-serif",
    body: "MinimalInter, Inter, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
  },
  ease: {
    out: Easing.bezier(0.22, 1, 0.36, 1),
    inOut: Easing.bezier(0.65, 0, 0.35, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 16, stiffness: 180, mass: 0.6 },
    smooth: { damping: 22, stiffness: 95, mass: 1.0 },
    settle: { damping: 26, stiffness: 120, mass: 0.9 },
  },
  safeZone: {
    top: 170,
    bottom: 1640,
    side: 76,
  },
} as const;
