const EPOCH = Date.UTC(2026, 0, 1)

export function androidVersionCode(now: Date): number {
  return Math.floor((now.getTime() - EPOCH) / 60_000)
}
