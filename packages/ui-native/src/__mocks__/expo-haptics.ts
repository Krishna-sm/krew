import { vi } from "vitest"

export const ImpactFeedbackStyle = {
  Light: "light",
  Medium: "medium",
  Heavy: "heavy",
} as const
export const impactAsync = vi.fn(() => Promise.resolve())
