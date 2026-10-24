import * as React from "react"
import type { UseSplashTimerOptions } from "../types"

export const SPLASH_DURATION_MS = 2000

export function useSplashTimer({
  onFinish,
  durationMs = SPLASH_DURATION_MS,
}: UseSplashTimerOptions): void {
  const onFinishRef = React.useRef(onFinish)

  React.useEffect(() => {
    onFinishRef.current = onFinish
  })

  React.useEffect(() => {
    const timer = setTimeout(() => onFinishRef.current(), durationMs)
    return () => clearTimeout(timer)
  }, [durationMs])
}
