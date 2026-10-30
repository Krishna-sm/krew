export type BadgeVariant = "success" | "warning" | "danger" | "info" | "neutral"

export const BADGE_VARIANTS = [
  "success",
  "warning",
  "danger",
  "info",
  "neutral",
] as const satisfies readonly BadgeVariant[]
