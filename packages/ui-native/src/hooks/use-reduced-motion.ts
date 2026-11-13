import { AccessibilityInfo } from "react-native"

import { useAccessibilityFlag } from "../internal/accessibility"

const readReduceMotion = () =>
  AccessibilityInfo.isReduceMotionEnabled?.() ?? Promise.resolve(false)

export function useReducedMotion(): boolean {
  return useAccessibilityFlag(readReduceMotion, "reduceMotionChanged")
}
