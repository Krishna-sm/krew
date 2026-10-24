import { vi } from "vitest"

export const ImpactFeedbackStyle = { Light: "light" } as const
export const impactAsync = vi.fn(() => Promise.resolve())
