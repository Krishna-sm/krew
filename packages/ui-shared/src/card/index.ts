export type CardVariant = "base" | "highlight"
export type CardPadding = "none" | "sm" | "md" | "lg"

export const CARD_VARIANTS = [
  "base",
  "highlight",
] as const satisfies readonly CardVariant[]

export const CARD_PADDINGS = [
  "none",
  "sm",
  "md",
  "lg",
] as const satisfies readonly CardPadding[]

export const CARD_VARIANT_CLASSES: Record<CardVariant, string> = {
  base: "bg-surface border-border",
  highlight: "bg-brand-soft border-brand/30",
}

export const CARD_PADDING_CLASSES: Record<CardPadding, string> = {
  none: "p-0",
  sm: "p-3",
  md: "p-4",
  lg: "p-5",
}
