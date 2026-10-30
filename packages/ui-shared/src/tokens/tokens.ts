export const colors = {
  brand: { light: "#1e9e6a", dark: "#34c88a" },
  "brand-text": { light: "#0f7a50", dark: "#34c88a" },
  "brand-strong": { light: "#0f5c43", dark: "#2bb27b" },
  "brand-soft": { light: "#e7f6ef", dark: "#12291f" },

  bg: { light: "#f6f8f7", dark: "#0e1211" },
  surface: { light: "#ffffff", dark: "#171c1a" },
  text: { light: "#111827", dark: "#f3f4f6" },
  "text-muted": { light: "#4b5563", dark: "#9ca3af" },
  border: { light: "#e5e7eb", dark: "#262c2a" },
  overlay: { light: "#000000", dark: "#000000" },

  "accent-blue": { light: "#3b6fe0", dark: "#6895f7" },
  "accent-blue-text": { light: "#2f5bc4", dark: "#6895f7" },
  "accent-blue-soft": { light: "#eaf1ff", dark: "#16213e" },
  "accent-orange": { light: "#d9701a", dark: "#f9a454" },
  "accent-orange-text": { light: "#a8530f", dark: "#f9a454" },
  "accent-orange-soft": { light: "#fff3e6", dark: "#332012" },
  "accent-violet": { light: "#7c4dff", dark: "#9b77ff" },
  "accent-violet-text": { light: "#6a3ce0", dark: "#9b77ff" },
  "accent-violet-soft": { light: "#f1eaff", dark: "#24183e" },
  "accent-pink": { light: "#e0457b", dark: "#ec6f9b" },
  "accent-pink-text": { light: "#b8285c", dark: "#ec6f9b" },
  "accent-pink-soft": { light: "#fdebf2", dark: "#351522" },

  "status-approved": { light: "#0f7a50", dark: "#34c88a" },
  "status-approved-bg": { light: "#e7f6ef", dark: "#12291f" },
  "status-pending": { light: "#b45309", dark: "#f59e0b" },
  "status-pending-bg": { light: "#fef3c7", dark: "#342407" },
  "status-rejected": { light: "#b91c1c", dark: "#f87171" },
  "status-rejected-bg": { light: "#fee2e2", dark: "#371616" },
  "status-upcoming": { light: "#1d4ed8", dark: "#60a5fa" },
  "status-upcoming-bg": { light: "#dbeafe", dark: "#142544" },
  "status-half-day": { light: "#6d28d9", dark: "#a78bfa" },
  "status-half-day-bg": { light: "#ede9fe", dark: "#261845" },
  "status-late": { light: "#c2410c", dark: "#fb923c" },
  "status-late-bg": { light: "#ffedd5", dark: "#381b0e" },
  "status-absent": { light: "#b91c1c", dark: "#f87171" },
  "status-absent-bg": { light: "#fee2e2", dark: "#351616" },
  "status-holiday": { light: "#4b5563", dark: "#9ca3af" },
  "status-holiday-bg": { light: "#f3f4f6", dark: "#1f2423" },
} as const

export const krewMark = {
  background: colors["brand-strong"].light,
  letter: colors.surface.light,
  dot: colors.brand.dark,
} as const

export type ColorName = keyof typeof colors
export type ColorGroup = "Brand" | "Neutral" | "Accent" | "Status"

export const colorGroups: readonly ColorGroup[] = [
  "Brand",
  "Neutral",
  "Accent",
  "Status",
] as const

export function getColorGroup(name: string): ColorGroup {
  if (name.startsWith("brand")) return "Brand"
  if (name.startsWith("accent-")) return "Accent"
  if (name.startsWith("status-")) return "Status"
  return "Neutral"
}

export const illustration = {
  skin: ["#f2c9a6", "#d9a07a", "#a9704c", "#7b4a2e"],
  hair: ["#24160f", "#1c1c1c", "#5b3824", "#3a2416"],
  ink: "#1f2937",
  blush: "#f28b82",
  chai: "#b5652b",
  chaiFoam: "#e6c49c",
  biscuit: "#e8b26a",
  biscuitEdge: "#c98b3e",
} as const

export const radius = {
  toast: 4,
  chip: 9999,
  button: 12,
  card: 16,
  sheet: 24,
} as const

export const springs = {
  quick: { damping: 20, stiffness: 220, mass: 0.7 },
  fluid: { damping: 18, stiffness: 160, mass: 0.9 },
  bouncy: { damping: 12, stiffness: 180, mass: 0.8 },
} as const

export const fonts = {
  family: "Outfit",
  native: {
    regular: "Outfit_400Regular",
    medium: "Outfit_500Medium",
    semibold: "Outfit_600SemiBold",
  },
  web: {
    sans: "'Outfit', sans-serif",
  },
} as const

export const typography = {
  "display-28": {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "600",
    letterSpacing: -0.56,
    nativeFontFamily: "Outfit_600SemiBold",
  },
  "heading-20": {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600",
    letterSpacing: -0.2,
    nativeFontFamily: "Outfit_600SemiBold",
  },
  "subhead-16": {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "500",
    letterSpacing: 0,
    nativeFontFamily: "Outfit_500Medium",
  },
  "body-14": {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400",
    letterSpacing: 0,
    nativeFontFamily: "Outfit_400Regular",
  },
  "body-14-medium": {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
    letterSpacing: 0,
    nativeFontFamily: "Outfit_500Medium",
  },
  "caption-12": {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "400",
    letterSpacing: 0.12,
    nativeFontFamily: "Outfit_400Regular",
  },
  "caption-12-medium": {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500",
    letterSpacing: 0.12,
    nativeFontFamily: "Outfit_500Medium",
  },
} as const
