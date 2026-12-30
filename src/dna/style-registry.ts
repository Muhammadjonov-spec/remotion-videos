import { z } from "zod";
import stylesJson from "./animation-styles.json";

export const StylePresetSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  description: z.string(),
  renderMode: z.enum(["vector-native", "hybrid-3d-or-ai"]),
  themeMode: z.enum(["light", "dark"]),
  colors: z.object({
    bg: z.string(),
    bgAlt: z.string(),
    surface: z.string(),
    ink: z.string(),
    muted: z.string(),
    faint: z.string(),
    hero: z.string(),
    heroSoft: z.string(),
  }),
  backdropPattern: z.enum([
    "spotlight-grid",
    "halftone",
    "brick-studs",
    "scanlines",
    "chalk-dust",
    "wireframe",
    "clean",
    "dots",
    "spotlight",
    "isometric",
  ]),
  stroke: z.object({
    lineWidth: z.number(),
    glowBlur: z.number(),
    roughness: z.number(),
    cardRadius: z.number(),
    borderWidth: z.number(),
    hardShadow: z.boolean(),
  }),
  motion: z.object({
    preset: z.enum(["smooth", "snappy", "bouncy"]),
    staggerFrames: z.number(),
  }),
});

export type StylePreset = z.infer<typeof StylePresetSchema>;

export const ALL_STYLE_PRESETS: StylePreset[] = z
  .array(StylePresetSchema)
  .parse(stylesJson.styles);

/**
 * Resolve a style preset by full id ("08-minimal-line"), number ("08" / "8"),
 * or slug ("minimal-line" / "minimal"). Falls back to 08-minimal-line.
 */
export function resolveStylePreset(styleKey?: string | undefined): StylePreset {
  if (!styleKey) {
    return ALL_STYLE_PRESETS.find((s) => s.id === stylesJson.defaultStyle) ?? ALL_STYLE_PRESETS[7]!;
  }
  const normalized = styleKey.trim().toLowerCase().replace(/^0(\d)$/, "0$1");
  const exact = ALL_STYLE_PRESETS.find(
    (s) =>
      s.id.toLowerCase() === normalized ||
      s.code === normalized ||
      s.code === normalized.padStart(2, "0") ||
      s.id.toLowerCase().endsWith(`-${normalized}`) ||
      s.name.toLowerCase() === normalized
  );
  if (exact) return exact;
  const fuzzy = ALL_STYLE_PRESETS.find(
    (s) => s.id.toLowerCase().includes(normalized) || s.name.toLowerCase().includes(normalized)
  );
  return fuzzy ?? ALL_STYLE_PRESETS[7]!;
}
