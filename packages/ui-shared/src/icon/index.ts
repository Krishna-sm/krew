import type { ColorName } from "../tokens"

export const ICON_SIZES = {
  sm: 20,
  md: 22,
  lg: 24,
} as const

export type IconSize = keyof typeof ICON_SIZES | number
export type IconColor = ColorName | "currentColor" | (string & {})
