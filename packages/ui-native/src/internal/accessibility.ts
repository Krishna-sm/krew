import * as React from "react"
import { AccessibilityInfo } from "react-native"

export function useAccessibilityFlag(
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
