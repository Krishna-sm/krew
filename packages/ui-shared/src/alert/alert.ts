export type AlertActionVariant =
  | "primary"
  | "secondary"
  | "destructive"
  | "ghost"
  | "danger"

/**
 * Normalizes action variants to design token button variants.
 * Specifically maps legacy or colloquial "danger" to "destructive".
 */
export function normalizeAlertActionVariant(
  variant?: AlertActionVariant,
  fallback: "primary" | "secondary" | "destructive" | "ghost" = "primary"
): "primary" | "secondary" | "destructive" | "ghost" {
  if (!variant) return fallback
  if (variant === "danger") return "destructive"
  return variant
}

/**
 * Checks if an alert contains a destructive/danger action, useful for
 * haptics on native or alertdialog accessibility semantics.
 */
export function isDestructiveAlert(
  actions?: Array<{ variant?: AlertActionVariant }>
): boolean {
  if (!actions || actions.length === 0) return false
  return actions.some(
    (action) => action.variant === "destructive" || action.variant === "danger"
  )
}
