import { AccessibilityInfo } from "react-native"

import { useAccessibilityFlag } from "../internal/accessibility"

const readScreenReader = () =>
  AccessibilityInfo.isScreenReaderEnabled?.() ?? Promise.resolve(false)

export function useScreenReaderEnabled(): boolean {
  return useAccessibilityFlag(readScreenReader, "screenReaderChanged")
}
