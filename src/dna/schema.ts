import { z } from "zod";

/**
 * Strict hex color string regex (#RGB, #RRGGBB, #RRGGBBAA)
 */
export const HexColorRegex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
export const HexColorSchema = z
  .string()
  .regex(HexColorRegex, "Invalid hex color format (must match #RGB, #RRGGBB, or #RRGGBBAA)");

/**
 * Video Audio Track Metadata Schema
 */
export const VideoAudioMetaSchema = z.object({
  sampleRate: z.number().positive(),
  channels: z.number().int().nonnegative(),
  codec: z.string().optional(),
});
export type VideoAudioMeta = z.infer<typeof VideoAudioMetaSchema>;

/**
 * Video File Technical Metadata Schema
 */
export const VideoMetaSchema = z.object({
  filePath: z.string().min(1),
  durationSec: z.number().nonnegative(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  aspectRatio: z.string().min(1),
  fps: z.number().positive(),
  bitrateKbps: z.number().nonnegative().optional(),
  codec: z.string().optional(),
  hasAudio: z.boolean(),
  audio: VideoAudioMetaSchema.optional(),
});
export type VideoMeta = z.infer<typeof VideoMetaSchema>;

/**
 * Scene Cut and Pacing Analysis Result Schema
 */
export const SceneDetectionResultSchema = z.object({
  videoPath: z.string().min(1),
  durationSec: z.number().nonnegative(),
  cuts: z.array(z.number().nonnegative()),
  cutsCount: z.number().int().nonnegative(),
  cutsPerMinute: z.number().nonnegative(),
  averageShotDurationSec: z.number().positive().max(60),
});
export type SceneDetectionResult = z.infer<typeof SceneDetectionResultSchema>;

/**
 * Pacing Sub-Schema
 */
export const PacingSchema = z.object({
  averageShotDurationSec: z
    .number()
    .positive("averageShotDurationSec must be strictly positive")
    .max(60, "averageShotDurationSec cannot exceed 60 seconds"),
  cutsPerMinute: z.number().nonnegative(),
  cutOnBeats: z.boolean(),
});
export type Pacing = z.infer<typeof PacingSchema>;

/**
 * Typography Sub-Schema
 */
export const TypographySchema = z.object({
  fontFamily: z.string().min(1),
  primaryColor: HexColorSchema,
  highlightColor: HexColorSchema,
  strokeColor: HexColorSchema,
  strokeWidthPx: z.number().nonnegative(),
  fontSizePx: z.number().positive(),
  animation: z.enum(["pop", "fade", "slide"]),
  wordsPerLine: z.number().int().positive(),
});
export type Typography = z.infer<typeof TypographySchema>;

/**
 * Color Palette Sub-Schema
 */
export const ColorPaletteSchema = z.object({
  primary: HexColorSchema,
  secondary: HexColorSchema,
  accent: HexColorSchema,
  background: HexColorSchema,
});
export type ColorPalette = z.infer<typeof ColorPaletteSchema>;

/**
 * Audio SFX Triggers Sub-Schema
 */
export const SfxTriggersSchema = z.object({
  onCut: z.string().min(1),
  onHighlight: z.string().min(1),
  onHook: z.string().min(1),
});
export type SfxTriggers = z.infer<typeof SfxTriggersSchema>;

/**
 * Audio Profile Sub-Schema
 */
export const AudioProfileSchema = z.object({
  bgmGenre: z.string().min(1),
  bgmVolumeDucked: z.number().min(0.05).max(0.4),
  bgmVolumeNormal: z.number().min(0.0).max(1.0),
  sfxTriggers: SfxTriggersSchema,
});
export type AudioProfile = z.infer<typeof AudioProfileSchema>;

/**
 * Complete Style DNA Specification Schema
 */
export const StyleDnaSchema = z.object({
  version: z.string().min(1),
  pacing: PacingSchema,
  typography: TypographySchema,
  colorPalette: ColorPaletteSchema,
  audioProfile: AudioProfileSchema,
});
export type StyleDna = z.infer<typeof StyleDnaSchema>;

/**
 * Subtitle Word Timestamp Contract Schema
 */
export const SubtitleWordSchema = z
  .object({
    word: z.string().min(1),
    startMs: z.number().nonnegative(),
    endMs: z.number().nonnegative(),
    startFrame: z.number().int().nonnegative(),
    endFrame: z.number().int().nonnegative(),
    highlight: z.boolean().optional(),
  })
  .refine((data) => data.endMs >= data.startMs, {
    message: "endMs must be greater than or equal to startMs",
    path: ["endMs"],
  });
export type SubtitleWord = z.infer<typeof SubtitleWordSchema>;

/**
 * Subtitles Array Schema
 */
export const SubtitlesSchema = z.array(SubtitleWordSchema);
export type Subtitles = z.infer<typeof SubtitlesSchema>;

/**
 * Storyboard Scene Item Schema
 */
export const SceneItemSchema = z.object({
  id: z.number().int().positive(),
  type: z.string().min(1),
  text: z.string().min(1),
  visualType: z.enum(["stock-video", "ai-image", "kinetic-svg", "talking-character"]).or(z.string()),
  filePath: z.string().optional(),
  mouthOpenFilePath: z.string().optional(),
  searchKeywords: z.array(z.string()).optional(),
  imagePrompt: z.string().optional(),
  sfx: z.string().optional(),
  transition: z.string().optional(),
  durationSec: z.number().positive().optional(),
});
export type SceneItem = z.infer<typeof SceneItemSchema>;

/**
 * Script Breakdown Schema
 */
export const ScriptBreakdownSchema = z.object({
  topic: z.string().optional(),
  scenes: z.array(SceneItemSchema).min(1, "Script breakdown must contain at least one scene"),
});
export type ScriptBreakdown = z.infer<typeof ScriptBreakdownSchema>;
