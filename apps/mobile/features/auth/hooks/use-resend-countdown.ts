import * as React from "react"

export interface UseResendCountdownResult {
  secondsLeft: number
  formattedTime: string
  isExpired: boolean
  reset: (seconds?: number) => void
}

export function formatCountdownTime(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds))
  const mins = Math.floor(safeSeconds / 60)
  const remainingSecs = safeSeconds % 60
  const paddedMins = mins.toString().padStart(2, "0")
  const paddedSecs = remainingSecs.toString().padStart(2, "0")
  return `${paddedMins}:${paddedSecs}`
}

export function useResendCountdown(
  initialSeconds: number = 120
): UseResendCountdownResult {
  const [secondsLeft, setSecondsLeft] = React.useState(initialSeconds)

  React.useEffect(() => {
    if (secondsLeft <= 0) return

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [secondsLeft])

  const reset = React.useCallback(
    (seconds?: number) => {
      setSecondsLeft(seconds ?? initialSeconds)
    },
    [initialSeconds]
  )

  const isExpired = secondsLeft <= 0
  const formattedTime = React.useMemo(
    () => formatCountdownTime(secondsLeft),
    [secondsLeft]
  )

  return {
    secondsLeft,
    formattedTime,
    isExpired,
    reset,
  }
}
