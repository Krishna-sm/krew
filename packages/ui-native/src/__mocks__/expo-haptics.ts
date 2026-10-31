import { vi } from "vitest"

export const ImpactFeedbackStyle = {
  Light: "light",
  Medium: "medium",
  Heavy: "heavy",
} as const
export const impactAsync = vi.fn(() => Promise.resolve())
export const selectionAsync = vi.fn(() => Promise.resolve())
export const notificationAsync = vi.fn(() => Promise.resolve())
export const NotificationFeedbackType = {
  Success: "success",
  Warning: "warning",
  Error: "error",
} as const
