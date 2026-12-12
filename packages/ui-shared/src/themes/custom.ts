import { contrastRatio, hexToRgb } from "../tokens/contrast"
import type { HexColor, ThemeContract } from "./contract"
import { themeFactory } from "./presets/krew-green"

export const CUSTOM_THEME_ID = "custom" as const

export const CUSTOM_THEME_TONES = [
  "balanced",
  "warm",
  "cool",
  "vibrant",
] as const
export type CustomThemeTone = (typeof CUSTOM_THEME_TONES)[number]

export interface RgbColor {
  readonly r: number
  readonly g: number
  readonly b: number
}

export const DEFAULT_CUSTOM_RGB: RgbColor = {
  r: 14,
  g: 165,
  b: 233,
}

export function clampRgbChannel(value: unknown, fallback = 0): number {
  const num = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(num)) return fallback
  return Math.min(255, Math.max(0, Math.round(num)))
}

export function clampRgb(input: Partial<RgbColor>): RgbColor {
  return {
    r: clampRgbChannel(input.r, DEFAULT_CUSTOM_RGB.r),
    g: clampRgbChannel(input.g, DEFAULT_CUSTOM_RGB.g),
    b: clampRgbChannel(input.b, DEFAULT_CUSTOM_RGB.b),
  }
}

export function parseCustomRgb(
  value: unknown,
  fallback: RgbColor | null = null
): RgbColor | null {
  if (!value || typeof value !== "object") return fallback
  const candidate = value as Record<string, unknown>
  const r = Number(candidate.r)
  const g = Number(candidate.g)
  const b = Number(candidate.b)
  if (![r, g, b].every((channel) => Number.isFinite(channel))) {
    return fallback
  }
  return clampRgb({ r, g, b })
}

export function rgbToHex(rgb: RgbColor): HexColor {
  const safe = clampRgb(rgb)
  const toByte = (n: number) => n.toString(16).padStart(2, "0")
  return `#${toByte(safe.r)}${toByte(safe.g)}${toByte(safe.b)}`
}

interface HslColor {
  readonly h: number
  readonly s: number
  readonly l: number
}

function rgbToHsl(rgb: RgbColor): HslColor {
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const delta = max - min

  if (delta === 0) {
    return { h: 215, s: 0, l }
  }

  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min)
  let h = 0
  if (max === r) {
    h = (g - b) / delta + (g < b ? 6 : 0)
  } else if (max === g) {
    h = (b - r) / delta + 2
  } else {
    h = (r - g) / delta + 4
  }
  return { h: (h / 6) * 360, s, l }
}

function hueToChannel(p: number, q: number, t: number): number {
  let wrapped = t
  if (wrapped < 0) wrapped += 1
  if (wrapped > 1) wrapped -= 1
  if (wrapped < 1 / 6) return p + (q - p) * 6 * wrapped
  if (wrapped < 1 / 2) return q
  if (wrapped < 2 / 3) return p + (q - p) * (2 / 3 - wrapped) * 6
  return p
}

function hslToHex(h: number, s: number, l: number): HexColor {
  const normalizedH = (((h % 360) + 360) % 360) / 360
  const clampedS = Math.min(1, Math.max(0, s))
  const clampedL = Math.min(1, Math.max(0, l))

  if (clampedS === 0) {
    const gray = Math.round(clampedL * 255)
    return rgbToHex({ r: gray, g: gray, b: gray })
  }

  const q =
    clampedL < 0.5
      ? clampedL * (1 + clampedS)
      : clampedL + clampedS - clampedL * clampedS
  const p = 2 * clampedL - q

  return rgbToHex({
    r: Math.round(hueToChannel(p, q, normalizedH + 1 / 3) * 255),
    g: Math.round(hueToChannel(p, q, normalizedH) * 255),
    b: Math.round(hueToChannel(p, q, normalizedH - 1 / 3) * 255),
  })
}

function solveContrastHex(
  h: number,
  s: number,
  startL: number,
  backgrounds: readonly HexColor[],
  minRatio: number,
  direction: "darker" | "lighter"
): HexColor {
  let l = Math.min(0.96, Math.max(0.06, startL))
  const step = direction === "darker" ? -0.02 : 0.02

  for (let i = 0; i < 48; i++) {
    const candidate = hslToHex(h, s, l)
    const passes = backgrounds.every(
      (bg) => contrastRatio(candidate, bg) >= minRatio
    )
    if (passes) return candidate
    const nextL = l + step
    if (nextL <= 0.03 || nextL >= 0.97) break
    l = nextL
  }

  return direction === "darker" ? hslToHex(h, s, 0.08) : hslToHex(h, s, 0.92)
}

const TONE_RANGES: Record<
  CustomThemeTone,
  {
    readonly hueSegments: readonly [number, number][]
    readonly saturation: readonly [number, number]
    readonly lightness: readonly [number, number]
  }
> = {
  balanced: {
    hueSegments: [[0, 360]],
    saturation: [0.58, 0.84],
    lightness: [0.38, 0.54],
  },
  warm: {
    hueSegments: [
      [0, 52],
      [325, 360],
    ],
    saturation: [0.65, 0.92],
    lightness: [0.42, 0.55],
  },
  cool: {
    hueSegments: [[165, 275]],
    saturation: [0.58, 0.88],
    lightness: [0.4, 0.56],
  },
  vibrant: {
    hueSegments: [[0, 360]],
    saturation: [0.82, 0.96],
    lightness: [0.44, 0.56],
  },
}

function pickInRange(min: number, max: number, roll: number): number {
  return min + (max - min) * roll
}

export function generateRgbFromPreference(
  tone: CustomThemeTone = "balanced",
  randomFn: () => number = Math.random
): RgbColor {
  const config = TONE_RANGES[tone]
  const segmentIndex = Math.min(
    config.hueSegments.length - 1,
    Math.floor(randomFn() * config.hueSegments.length)
  )
  const [hueMin, hueMax] = config.hueSegments[segmentIndex] ?? [0, 360]
  const h = pickInRange(hueMin, hueMax, randomFn())
  const s = pickInRange(config.saturation[0], config.saturation[1], randomFn())
  const l = pickInRange(config.lightness[0], config.lightness[1], randomFn())
  const [r, g, b] = hexToRgb(hslToHex(h, s, l))
  return { r, g, b }
}

export function createCustomThemeFromRgb(
  rgb: RgbColor,
  options?: { readonly label?: string; readonly description?: string }
): ThemeContract {
  const safeRgb = clampRgb(rgb)
  const { h, s, l } = rgbToHsl(safeRgb)
  const isNeutral = s < 0.08
  const brandSat = isNeutral ? 0.08 : Math.max(s, 0.48)
  const neutralSat = isNeutral ? 0.04 : 0.14

  const surfaceLight: HexColor = "#ffffff"
  const bgLight = hslToHex(h, neutralSat, 0.97)
  const textLight = solveContrastHex(
    h,
    neutralSat,
    0.11,
    [surfaceLight, bgLight],
    12.0,
    "darker"
  )
  const textMutedLight = solveContrastHex(
    h,
    neutralSat * 0.85,
    0.36,
    [surfaceLight, bgLight],
    5.2,
    "darker"
  )
  const borderLight = hslToHex(h, neutralSat, 0.89)

  const bgDark = hslToHex(h, neutralSat * 1.4, 0.07)
  const surfaceDark = hslToHex(h, neutralSat * 1.4, 0.11)
  const textDark = solveContrastHex(
    h,
    neutralSat * 0.5,
    0.95,
    [surfaceDark, bgDark],
    12.0,
    "lighter"
  )
  const borderDark = hslToHex(h, neutralSat * 1.2, 0.22)

  const brandSoftLight = hslToHex(h, Math.min(brandSat, 0.72), 0.94)
  const brandSoftDark = hslToHex(h, Math.min(brandSat * 0.65, 0.52), 0.16)

  const textMutedDark = solveContrastHex(
    h,
    neutralSat * 0.6,
    0.69,
    [surfaceDark, bgDark, brandSoftDark],
    5.2,
    "lighter"
  )

  const brandLight = solveContrastHex(
    h,
    brandSat,
    Math.min(0.5, Math.max(0.28, l)),
    [surfaceLight],
    3.25,
    "darker"
  )
  const brandTextLight = solveContrastHex(
    h,
    brandSat,
    Math.min(0.42, l),
    [surfaceLight, bgLight, brandSoftLight],
    4.8,
    "darker"
  )
  const brandStrongLight = solveContrastHex(
    h,
    brandSat,
    Math.min(0.36, l),
    [surfaceLight],
    5.2,
    "darker"
  )

  const brandDark = solveContrastHex(
    h,
    Math.min(brandSat, 0.88),
    0.66,
    [surfaceDark, bgDark],
    4.8,
    "lighter"
  )
  const brandTextDark = solveContrastHex(
    h,
    Math.min(brandSat, 0.85),
    0.72,
    [surfaceDark, bgDark, brandSoftDark],
    4.8,
    "lighter"
  )
  const brandStrongDark = solveContrastHex(
    h,
    Math.min(brandSat, 0.88),
    0.66,
    [bgDark],
    5.2,
    "lighter"
  )

  return themeFactory.extend({
    id: CUSTOM_THEME_ID,
    label: options?.label ?? "Create own theme",
    description:
      options?.description ??
      `Custom palette from RGB(${safeRgb.r}, ${safeRgb.g}, ${safeRgb.b})`,
    status: "stable",
    colors: {
      brand: { light: brandLight, dark: brandDark },
      "brand-text": { light: brandTextLight, dark: brandTextDark },
      "brand-strong": { light: brandStrongLight, dark: brandStrongDark },
      "brand-soft": { light: brandSoftLight, dark: brandSoftDark },
      bg: { light: bgLight, dark: bgDark },
      surface: { light: surfaceLight, dark: surfaceDark },
      text: { light: textLight, dark: textDark },
      "text-muted": { light: textMutedLight, dark: textMutedDark },
      border: { light: borderLight, dark: borderDark },
    },
    krewMark: {
      background: brandStrongLight,
      letter: "#ffffff",
      dot: brandDark,
    },
  })
}
