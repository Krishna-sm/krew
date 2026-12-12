import {
  DEFAULT_THEME_ID,
  resolveThemeColors,
  type ThemeMode,
} from "@krew/ui-shared/themes"
import type {
  Toast,
  ToastStatusVariant,
  ToastVariant,
} from "@krew/ui-shared/toast"
import type { ColorName } from "@krew/ui-shared/tokens"

export const TOAST_POSITIONS = ["top", "bottom"] as const
export type ToastPosition = (typeof TOAST_POSITIONS)[number]

export interface ToastInsets {
  top: number
  bottom: number
}

export const TOAST_GUTTER = 16
export const TOAST_EDGE_GAP = 8
export const TOAST_GAP = 8
export const TOAST_SCREEN_READER_SCALE = 2
export const TOAST_SWIPE_DISTANCE = 48
const TOAST_SWIPE_VELOCITY = 800

const VARIANT_COLORS: Record<ToastStatusVariant, ColorName> = {
  success: "status-approved",
  info: "status-upcoming",
  warning: "status-pending",
  error: "status-rejected",
}

const VARIANT_LABELS: Record<Exclude<ToastVariant, "neutral">, string> = {
  loading: "Loading",
  success: "Success",
  info: "Info",
  warning: "Warning",
  error: "Error",
}

export function inverseColors(
  scheme: ThemeMode,
  themeId: string | null = DEFAULT_THEME_ID
) {
  const inverse: ThemeMode = scheme === "dark" ? "light" : "dark"
  const resolved = resolveThemeColors(themeId, inverse)
  const pick = (name: ColorName) => resolved[name]
  return {
    surface: pick("bg"),
    border: pick("border"),
    text: pick("text"),
    muted: pick("text-muted"),
    action: pick("brand-text"),
    icon: (variant: ToastStatusVariant) => pick(VARIANT_COLORS[variant]),
  }
}

export function toastAnnouncement(toast: Toast<ToastPosition>): string {
  const label =
    toast.variant === "neutral" ? undefined : VARIANT_LABELS[toast.variant]
  return [label ? `${label}: ${toast.title}` : toast.title, toast.description]
    .filter(Boolean)
    .join(". ")
}

export function swipeTranslation(
  position: ToastPosition,
  translationX: number,
  translationY: number
) {
  "worklet"
  const towardEdge =
    position === "top" ? Math.min(0, translationY) : Math.max(0, translationY)
  return { x: translationX, y: towardEdge }
}

export function isSwipeDismiss(
  position: ToastPosition,
  event: {
    translationX: number
    translationY: number
    velocityX: number
    velocityY: number
  }
): boolean {
  "worklet"
  const edge = position === "top" ? -1 : 1
  const sideways =
    Math.abs(event.translationX) >= TOAST_SWIPE_DISTANCE ||
    Math.abs(event.velocityX) >= TOAST_SWIPE_VELOCITY
  const toEdge =
    event.translationY * edge >= TOAST_SWIPE_DISTANCE ||
    event.velocityY * edge >= TOAST_SWIPE_VELOCITY
  return sideways || toEdge
}

export function edgeOffset(
  position: ToastPosition,
  insets: ToastInsets,
  keyboardHeight: number
): number {
  const inset =
    position === "top" ? insets.top : Math.max(insets.bottom, keyboardHeight)
  return inset + TOAST_EDGE_GAP
}
