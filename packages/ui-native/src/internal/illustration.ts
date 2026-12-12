import {
  DEFAULT_THEME_ID,
  getTheme,
  resolveThemeColors,
  type ThemeMode,
} from "@krew/ui-shared/themes"
import type { ColorName } from "@krew/ui-shared/tokens"
import type { ViewStyle } from "react-native"

export type IllustrationScheme = ThemeMode

export function floatingShadow(
  scheme: IllustrationScheme,
  shadowColor: string = resolveThemeColors(DEFAULT_THEME_ID, "light").text
): ViewStyle {
  return {
    shadowColor,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: scheme === "dark" ? 0.35 : 0.08,
    shadowRadius: 16,
    elevation: 4,
  }
}

export function illustrationColors(
  scheme: IllustrationScheme,
  themeId: string | null = DEFAULT_THEME_ID
) {
  const theme = getTheme(themeId)
  const resolved = resolveThemeColors(theme.id, scheme)
  const pick = (name: ColorName) => resolved[name]
  return {
    scheme,
    surface: pick("surface"),
    border: pick("border"),
    text: pick("text"),
    muted: pick("text-muted"),
    brand: pick("brand"),
    brandText: pick("brand-text"),
    brandStrong: pick("brand-strong"),
    attendance: pick("accent-blue"),
    leave: pick("accent-orange"),
    feedback: pick("accent-violet"),
    kudos: pick("accent-pink"),
    pending: pick("status-pending"),
    dot: theme.krewMark.dot,
  }
}

export type IllustrationColors = ReturnType<typeof illustrationColors>

export function shade(hex: string, factor: number): string {
  const value = Number.parseInt(hex.slice(1), 16)
  const channel = (shift: number) =>
    Math.round(((value >> shift) & 255) * factor)
      .toString(16)
      .padStart(2, "0")
  return `#${channel(16)}${channel(8)}${channel(0)}`
}

export const ART_WIDTH = 280
export const ART_HEIGHT = 330
export const ART_VIEWBOX = `0 0 ${ART_WIDTH} ${ART_HEIGHT}`

export interface ArtFrame {
  scale: number
  offsetX: number
  offsetY: number
}

export function artFrame(width: number, height: number): ArtFrame {
  const scale = Math.max(width / ART_WIDTH, height / ART_HEIGHT)
  return {
    scale,
    offsetX: (width - ART_WIDTH * scale) / 2,
    offsetY: height - ART_HEIGHT * scale,
  }
}

export const POP_STAGGER_MS = 90

export const STEAM_DURATION_MS = 2600

export const STEAM_WISPS = [
  { x: 98, delay: 0 },
  { x: 170, delay: STEAM_DURATION_MS / 4 },
  { x: 110, delay: STEAM_DURATION_MS / 2 },
  { x: 182, delay: (STEAM_DURATION_MS * 3) / 4 },
] as const

export const ORBIT_DURATION_MS = 48000

export type ShirtKey =
  | "attendance"
  | "kudos"
  | "leave"
  | "feedback"
  | "brandStrong"
export type ToneIndex = 0 | 1 | 2 | 3
export type HairStyle = "short" | "long" | "bun" | "curly" | "turban"

export const CREW_RING_MEMBERS: ReadonlyArray<{
  skin: ToneIndex
  hair: ToneIndex
  hairStyle: HairStyle
  shirt: ShirtKey
}> = [
  { skin: 0, hair: 0, hairStyle: "short", shirt: "attendance" },
  { skin: 1, hair: 1, hairStyle: "long", shirt: "kudos" },
  { skin: 2, hair: 2, hairStyle: "bun", shirt: "leave" },
  { skin: 3, hair: 3, hairStyle: "turban", shirt: "feedback" },
  { skin: 0, hair: 0, hairStyle: "curly", shirt: "brandStrong" },
  { skin: 2, hair: 1, hairStyle: "long", shirt: "attendance" },
]

export const RING = { cx: 140, cy: 190, radius: 106, avatar: 30 }
export const ORBIT_SIZE = (RING.radius + RING.avatar) * 2

export function orbitPosition(index: number, count: number) {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count
  const center = ORBIT_SIZE / 2
  return {
    x: center + RING.radius * Math.cos(angle),
    y: center + RING.radius * Math.sin(angle),
  }
}

export const NAMASTE_GREETINGS = [
  { label: "Namaste 🙏", left: "6%", top: "8%", rotate: -5 },
  { label: "Vanakkam", left: "60%", top: "6%", rotate: 4 },
  { label: "Kem cho", left: "4%", top: "30%", rotate: 3 },
  { label: "Sat Sri Akal", left: "56%", top: "30%", rotate: -4 },
  { label: "Hello 👋", left: "66%", top: "52%", rotate: 5 },
] as const
