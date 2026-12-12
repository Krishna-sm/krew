import type { ThemeColors } from "../themes/contract"

const WCAG_AA_TEXT = 4.5
const WCAG_AA_NON_TEXT = 3.0

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "")
  const num = parseInt(clean, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

function toLinear(v: number): number {
  const s = v / 255
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex)
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}

export function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1)
  const l2 = relativeLuminance(hex2)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

export interface ContrastCheckCase {
  readonly label: string
  readonly fg: string
  readonly bg: string
  readonly minRatio: number
}

const MODES = ["light", "dark"] as const
const ACCENT_HUES = ["blue", "orange", "violet", "pink"] as const
const STATUS_NAMES = [
  "approved",
  "pending",
  "rejected",
  "upcoming",
  "half-day",
  "late",
  "absent",
  "holiday",
] as const
const TOAST_TEXT_KEYS = ["text", "text-muted", "brand-text"] as const
const TOAST_ICON_KEYS = [
  "status-approved",
  "status-upcoming",
  "status-pending",
  "status-rejected",
] as const

export function getThemeContrastCases(
  themeColors: ThemeColors
): ContrastCheckCase[] {
  const cases: ContrastCheckCase[] = [
    {
      label: "muted text on bg (light)",
      fg: themeColors["text-muted"].light,
      bg: themeColors.bg.light,
      minRatio: WCAG_AA_TEXT,
    },
    {
      label: "muted text on brand-soft (dark)",
      fg: themeColors["text-muted"].dark,
      bg: themeColors["brand-soft"].dark,
      minRatio: WCAG_AA_TEXT,
    },
    {
      label: "white text on brand-strong (light)",
      fg: themeColors.surface.light,
      bg: themeColors["brand-strong"].light,
      minRatio: WCAG_AA_TEXT,
    },
    {
      label: "dark bg text on brand-strong (dark)",
      fg: themeColors.bg.dark,
      bg: themeColors["brand-strong"].dark,
      minRatio: WCAG_AA_TEXT,
    },
    {
      label: "brand-text on brand-soft (light)",
      fg: themeColors["brand-text"].light,
      bg: themeColors["brand-soft"].light,
      minRatio: WCAG_AA_TEXT,
    },
    {
      label: "brand fill/icon on surface (light)",
      fg: themeColors.brand.light,
      bg: themeColors.surface.light,
      minRatio: WCAG_AA_NON_TEXT,
    },
    {
      label: "inverse toast bg separation (dark vs light)",
      fg: themeColors.bg.dark,
      bg: themeColors.bg.light,
      minRatio: WCAG_AA_NON_TEXT,
    },
  ]

  for (const mode of MODES) {
    cases.push(
      {
        label: `body text on surface (${mode})`,
        fg: themeColors.text[mode],
        bg: themeColors.surface[mode],
        minRatio: WCAG_AA_TEXT,
      },
      {
        label: `muted text on surface (${mode})`,
        fg: themeColors["text-muted"][mode],
        bg: themeColors.surface[mode],
        minRatio: WCAG_AA_TEXT,
      },
      {
        label: `brand-text on surface (${mode})`,
        fg: themeColors["brand-text"][mode],
        bg: themeColors.surface[mode],
        minRatio: WCAG_AA_TEXT,
      }
    )

    for (const hue of ACCENT_HUES) {
      cases.push(
        {
          label: `accent-${hue}-text on soft (${mode})`,
          fg: themeColors[`accent-${hue}-text`][mode],
          bg: themeColors[`accent-${hue}-soft`][mode],
          minRatio: WCAG_AA_TEXT,
        },
        {
          label: `accent-${hue}-text on surface (${mode})`,
          fg: themeColors[`accent-${hue}-text`][mode],
          bg: themeColors.surface[mode],
          minRatio: WCAG_AA_TEXT,
        },
        {
          label: `accent-${hue} icon on soft (${mode})`,
          fg: themeColors[`accent-${hue}`][mode],
          bg: themeColors[`accent-${hue}-soft`][mode],
          minRatio: WCAG_AA_NON_TEXT,
        }
      )
    }

    for (const status of STATUS_NAMES) {
      cases.push({
        label: `status-${status} on tint (${mode})`,
        fg: themeColors[`status-${status}`][mode],
        bg: themeColors[`status-${status}-bg`][mode],
        minRatio: WCAG_AA_TEXT,
      })
    }

    for (const key of TOAST_TEXT_KEYS) {
      cases.push({
        label: `toast ${key} on bg (${mode})`,
        fg: themeColors[key][mode],
        bg: themeColors.bg[mode],
        minRatio: WCAG_AA_TEXT,
      })
    }

    for (const key of TOAST_ICON_KEYS) {
      cases.push({
        label: `toast ${key} icon on bg (${mode})`,
        fg: themeColors[key][mode],
        bg: themeColors.bg[mode],
        minRatio: WCAG_AA_NON_TEXT,
      })
    }
  }

  return cases
}
