import type { ColorName } from "@krew/tokens"

export const COLOR_TEXT_CLASSES: Record<ColorName, string> = {
  brand: "text-brand",
  "brand-text": "text-brand-text",
  "brand-strong": "text-brand-strong",
  "brand-soft": "text-brand-soft",
  bg: "text-bg",
  surface: "text-surface",
  text: "text-text",
  "text-muted": "text-text-muted",
  border: "text-border",
  overlay: "text-overlay",
  "module-attendance": "text-module-attendance",
  "module-attendance-soft": "text-module-attendance-soft",
  "module-leave": "text-module-leave",
  "module-leave-soft": "text-module-leave-soft",
  "module-feedback": "text-module-feedback",
  "module-feedback-soft": "text-module-feedback-soft",
  "module-kudos": "text-module-kudos",
  "module-kudos-soft": "text-module-kudos-soft",
  "status-approved": "text-status-approved",
  "status-approved-bg": "text-status-approved-bg",
  "status-pending": "text-status-pending",
  "status-pending-bg": "text-status-pending-bg",
  "status-rejected": "text-status-rejected",
  "status-rejected-bg": "text-status-rejected-bg",
  "status-upcoming": "text-status-upcoming",
  "status-upcoming-bg": "text-status-upcoming-bg",
  "status-half-day": "text-status-half-day",
  "status-half-day-bg": "text-status-half-day-bg",
  "status-late": "text-status-late",
  "status-late-bg": "text-status-late-bg",
  "status-absent": "text-status-absent",
  "status-absent-bg": "text-status-absent-bg",
  "status-holiday": "text-status-holiday",
  "status-holiday-bg": "text-status-holiday-bg",
}

export function getColorTextClass(color: ColorName): string {
  return COLOR_TEXT_CLASSES[color]
}
