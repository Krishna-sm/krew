const MOTION_PROPS = ["x", "y", "scale", "rotate", "opacity"] as const
export type MotionProp = (typeof MOTION_PROPS)[number]

export type Keyframe = { at: number } & Partial<Record<MotionProp, number>>

export type MotionEasing = "linear" | "ease-in-out" | "ease-out"

export interface Loop {
  durationMs: number
  delayMs: number
  easing: MotionEasing
  rest: number
  frames: readonly Keyframe[]
}

const MOTION_DEFAULTS: Record<MotionProp, number> = {
  x: 0,
  y: 0,
  scale: 1,
  rotate: 0,
  opacity: 1,
}

export function loopProps(loop: Loop): MotionProp[] {
  return MOTION_PROPS.filter((prop) =>
    loop.frames.some((frame) => frame[prop] !== undefined)
  )
}

export function track(
  loop: Loop,
  prop: MotionProp
): { input: number[]; output: number[] } {
  return {
    input: loop.frames.map((frame) => frame.at),
    output: loop.frames.map((frame) => frame[prop] ?? MOTION_DEFAULTS[prop]),
  }
}

export function sample(loop: Loop, at: number): Record<MotionProp, number> {
  const { frames } = loop
  const nextIndex = frames.findIndex((frame) => frame.at >= at)
  const toIndex = nextIndex === -1 ? frames.length - 1 : nextIndex
  const to = frames[toIndex]
  const from = frames[Math.max(0, toIndex - 1)]
  if (!to || !from) throw new Error("sample: loop has no frames")
  const span = to.at - from.at
  const t = span === 0 ? 1 : (at - from.at) / span
  const value = (prop: MotionProp) => {
    const a = from[prop] ?? MOTION_DEFAULTS[prop]
    const b = to[prop] ?? MOTION_DEFAULTS[prop]
    return a + (b - a) * t
  }
  return {
    x: value("x"),
    y: value("y"),
    scale: value("scale"),
    rotate: value("rotate"),
    opacity: value("opacity"),
  }
}

export function staggered(loop: Loop, delayMs: number): Loop {
  return { ...loop, delayMs }
}
