export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive"
export type ButtonSize = "sm" | "md" | "lg"
export type ButtonLoadingPosition = "left" | "right"

export const BUTTON_VARIANTS = [
  "primary",
  "secondary",
  "ghost",
  "destructive",
] as const satisfies readonly ButtonVariant[]

export const BUTTON_SIZES = [
  "sm",
  "md",
  "lg",
] as const satisfies readonly ButtonSize[]
