export type ChipVariant = "filter" | "input" | "ghost" | "outline"
export type ChipSize = "sm" | "md"

export const CHIP_VARIANTS: readonly ChipVariant[] = [
  "filter",
  "input",
  "ghost",
  "outline",
] as const

export const CHIP_SIZES: readonly ChipSize[] = ["sm", "md"] as const
