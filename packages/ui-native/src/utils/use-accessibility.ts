import * as React from "react"
import { AccessibilityInfo } from "react-native"

function useAccessibilityFlag(
  read: () => Promise<boolean>,
  event: "reduceMotionChanged" | "screenReaderChanged"
): boolean {
  const [enabled, setEnabled] = React.useState(false)

  React.useEffect(() => {
    let mounted = true
    read().then((value) => {
      if (mounted) setEnabled(value)
    })
    const sub = AccessibilityInfo.addEventListener?.(
      event,
      (value: boolean) => {
        if (mounted) setEnabled(value)
      }
    )
    return () => {
      mounted = false
      sub?.remove?.()
    }
  }, [event, read])

  return enabled
}

const readReduceMotion = () =>
  AccessibilityInfo.isReduceMotionEnabled?.() ?? Promise.resolve(false)
const readScreenReader = () =>
  AccessibilityInfo.isScreenReaderEnabled?.() ?? Promise.resolve(false)

export function useReducedMotion(): boolean {
  return useAccessibilityFlag(readReduceMotion, "reduceMotionChanged")
}

export function useScreenReaderEnabled(): boolean {
  return useAccessibilityFlag(readScreenReader, "screenReaderChanged")
}
