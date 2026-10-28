import { useEffect, useState } from "react"

export function useSecondsLeft(deadline: number): number {
  const [now, setNow] = useState(Date.now)
  const secondsLeft = Math.max(0, Math.ceil((deadline - now) / 1000))

  useEffect(() => {
    if (secondsLeft === 0) return
    const timer = window.setTimeout(() => setNow(Date.now()), 250)
    return () => window.clearTimeout(timer)
  }, [now, secondsLeft])

  return secondsLeft
}
