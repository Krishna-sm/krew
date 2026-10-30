export function nextIndex(index: number, count: number): number {
  return count === 0 ? 0 : (index + 1) % count
}

export function slideFromOffset(
  offsetX: number,
  width: number,
  count: number
): number {
  if (width <= 0 || count === 0) return 0
  return Math.max(0, Math.round(offsetX / width)) % count
}

export function scrollPage(from: number, to: number, count: number): number {
  return count > 1 && from === count - 1 && to === 0 ? count : to
}

export function loopedOffset(
  offsetX: number,
  width: number,
  count: number
): number | null {
  const loopStart = count * width
  return count > 1 && width > 0 && offsetX >= loopStart - 0.5
    ? offsetX - loopStart
    : null
}

export interface AutoPlayState {
  autoPlayMs?: number
  count: number
  dragging: boolean
  reducedMotion: boolean
  screenReader: boolean
}

export function isAutoPlaying({
  autoPlayMs,
  count,
  dragging,
  reducedMotion,
  screenReader,
}: AutoPlayState): boolean {
  return (
    autoPlayMs !== undefined &&
    count > 1 &&
    !dragging &&
    !reducedMotion &&
    !screenReader
  )
}
