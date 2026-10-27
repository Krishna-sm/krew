import {
  type Box,
  circleBox,
  markDot,
  type MarkPlacement,
  markPoint,
  markScale,
  wordmarkDot,
  type WordmarkPlacement,
} from "./geometry"
import { type Loop, staggered } from "./motion"

export type ConnectionStatus = "offline" | "reconnecting" | "online"
export type SparkleTone = "brand" | "kudos" | "feedback"

export const ABSENT_DOT_OPACITY = 0.45

export interface Sparkle {
  x: number
  y: number
  scale: number
  tone: SparkleTone
  loop: Loop
}

const pulse = (durationMs: number, low: number): Loop => ({
  durationMs,
  delayMs: 0,
  easing: "ease-in-out",
  rest: 0,
  frames: [
    { at: 0, opacity: 1 },
    { at: 0.5, opacity: low },
    { at: 1, opacity: 1 },
  ],
})

const TWINKLE: Loop = {
  durationMs: 2400,
  delayMs: 0,
  easing: "ease-in-out",
  rest: 0.3,
  frames: [
    { at: 0, scale: 0, opacity: 0 },
    { at: 0.3, scale: 1, opacity: 1 },
    { at: 0.6, scale: 0.6, opacity: 0 },
    { at: 1, scale: 0, opacity: 0 },
  ],
}

const sparkle = (
  x: number,
  y: number,
  scale: number,
  tone: SparkleTone,
  delayMs: number
): Sparkle => ({ x, y, scale, tone, loop: staggered(TWINKLE, delayMs) })

export function sparkleBox(s: Sparkle): Box {
  return circleBox({ cx: s.x, cy: s.y, r: 10 * s.scale })
}

const ARC: Loop = {
  durationMs: 1800,
  delayMs: 0,
  easing: "ease-in-out",
  rest: 0.3,
  frames: [
    { at: 0, opacity: 0.18 },
    { at: 0.2, opacity: 1 },
    { at: 0.45, opacity: 1 },
    { at: 1, opacity: 0.18 },
  ],
}

const signalMark: MarkPlacement = { x: 78, y: 62, size: 84 }
export const SIGNAL_HUNT = {
  mark: signalMark,
  dot: markDot(signalMark),
  dim: pulse(1800, 0.35),
  base: { cx: 120, cy: 54, r: 3.5 },
  arcStrokeWidth: 5,
  arcs: [
    "M111.5 47.5 A12 12 0 0 1 128.5 47.5",
    "M104.4 40.4 A22 22 0 0 1 135.6 40.4",
    "M97.4 33.4 A32 32 0 0 1 142.6 33.4",
  ].map((d, i) => ({ d, loop: staggered(ARC, i * 250) })),
  reconnectingDurationMs: 900,
} as const

const unpluggedMark: MarkPlacement = { x: 48, y: 60, size: 72 }
const looseDot = { cx: 182, cy: 58, r: 9 }
const unpluggedSocket = markDot(unpluggedMark)
export const UNPLUGGED_DOT = {
  mark: unpluggedMark,
  socket: unpluggedSocket,
  looseDot,
  looseBox: circleBox(looseDot, 6),
  bob: {
    durationMs: 3000,
    delayMs: 0,
    easing: "ease-in-out",
    rest: 0,
    frames: [
      { at: 0, y: 0 },
      { at: 0.5, y: -4 },
      { at: 1, y: 0 },
    ],
  } satisfies Loop,
  reconnect: {
    x: unpluggedSocket.cx - looseDot.cx,
    y: unpluggedSocket.cy - looseDot.cy,
    scale: unpluggedSocket.r / looseDot.r,
  },
  tethers: ["M100 84 Q118 64 132 57", "M148 52 Q162 50 172 56"],
  tetherDash: "4 5",
} as const

const RING_PULSE: Loop = {
  durationMs: 2400,
  delayMs: 0,
  easing: "ease-out",
  rest: 0,
  frames: [
    { at: 0, scale: 1, opacity: 0.6 },
    { at: 1, scale: 1.9, opacity: 0 },
  ],
}

const radarMark: MarkPlacement = { x: 84, y: 54, size: 72 }
const radarRing = { cx: 120, cy: 90, r: 42 }
export const RADAR = {
  mark: radarMark,
  dot: markDot(radarMark),
  ring: radarRing,
  ringBox: circleBox(radarRing, 1),
  rings: [0, 800, 1600].map((delayMs) => staggered(RING_PULSE, delayMs)),
} as const

const kudosMark: MarkPlacement = { x: 78, y: 50, size: 84 }
const heartCenter = markPoint(kudosMark, 628, 440)
const heartScale = 8 * markScale(kudosMark)
export const KUDOS_HEART = {
  mark: kudosMark,
  heart: {
    d: "M0 8 C-14 -2 -12 -14 -5 -14 C-2 -14 0 -11 0 -9 C0 -11 2 -14 5 -14 C12 -14 14 -2 0 8Z",
    x: heartCenter.x,
    y: heartCenter.y,
    scale: heartScale,
  },
  heartBox: {
    x: heartCenter.x - 14 * heartScale,
    y: heartCenter.y - 14 * heartScale,
    width: 28 * heartScale,
    height: 22 * heartScale,
  },
  beat: {
    durationMs: 1600,
    delayMs: 0,
    easing: "ease-in-out",
    rest: 0,
    frames: [
      { at: 0, scale: 1 },
      { at: 0.15, scale: 1.22 },
      { at: 0.3, scale: 0.96 },
      { at: 0.45, scale: 1.1 },
      { at: 0.6, scale: 1 },
      { at: 1, scale: 1 },
    ],
  } satisfies Loop,
  sparkles: [
    sparkle(60, 50, 0.9, "kudos", 0),
    sparkle(184, 62, 0.7, "feedback", 600),
    sparkle(176, 148, 0.8, "brand", 1200),
    sparkle(58, 140, 0.55, "kudos", 1800),
  ],
} as const

const fourMark: MarkPlacement = { x: 84, y: 58, size: 72 }
const fourDot = markDot(fourMark)
const lookLeft = 160 * markScale(fourMark)
const lookRight = 120 * markScale(fourMark)
export const FOUR_OH_FOUR = {
  mark: fourMark,
  dot: fourDot,
  dotBox: circleBox(fourDot),
  digitScale: 66 / 703,
  digits: [
    { x: 17.7, y: 62 },
    { x: 165.7, y: 62 },
  ],
  look: {
    durationMs: 4000,
    delayMs: 0,
    easing: "ease-in-out",
    rest: 0,
    frames: [
      { at: 0, x: 0 },
      { at: 0.12, x: 0 },
      { at: 0.22, x: -lookLeft },
      { at: 0.4, x: -lookLeft },
      { at: 0.5, x: lookRight },
      { at: 0.68, x: lookRight },
      { at: 0.78, x: 0 },
      { at: 1, x: 0 },
    ],
  } satisfies Loop,
} as const

const fallenMark: MarkPlacement = { x: 80, y: 44, size: 80 }
export const FALLEN_DOT = {
  mark: fallenMark,
  socket: markDot(fallenMark),
  tilt: { angle: -8, cx: 120, cy: 84 },
  blink: pulse(1600, 0.35),
  floor: { x1: 56, y1: 152, x2: 200, y2: 152 },
  dot: { cx: 172, cy: 143, r: 8 },
  shadow: { cx: 172, cy: 152, rx: 8, ry: 2 },
  rollBox: { x: 158, y: 133, width: 28, height: 22 },
  roll: {
    durationMs: 2800,
    delayMs: 0,
    easing: "ease-in-out",
    rest: 0,
    frames: [
      { at: 0, x: 0 },
      { at: 0.5, x: -14 },
      { at: 1, x: 0 },
    ],
  } satisfies Loop,
} as const

const wordmark: WordmarkPlacement = { x: 14, y: 66, scale: 0.07 }
const period = wordmarkDot(wordmark)
const wanderer = { cx: period.cx, cy: period.cy, r: 6 }
export const WANDERING_PERIOD = {
  wordmark,
  socket: period,
  dot: wanderer,
  dotBox: circleBox(wanderer),
  trail: "M184 119 Q216 120 222 96 Q228 72 206 62",
  trailDash: "2 6",
  sparkle: sparkle(214, 50, 0.6, "brand", 0),
  wander: {
    durationMs: 5000,
    delayMs: 0,
    easing: "ease-in-out",
    rest: 0,
    frames: [
      { at: 0, x: 0, y: 0 },
      { at: 0.08, x: 0, y: 0 },
      { at: 0.18, x: 25, y: -5 },
      { at: 0.26, x: 38, y: -23 },
      { at: 0.34, x: 37, y: -43 },
      { at: 0.42, x: 22, y: -57 },
      { at: 0.62, x: 22, y: -57 },
      { at: 0.7, x: 37, y: -43 },
      { at: 0.78, x: 38, y: -23 },
      { at: 0.86, x: 25, y: -5 },
      { at: 0.94, x: 0, y: 0 },
      { at: 1, x: 0, y: 0 },
    ],
  } satisfies Loop,
} as const

const ringFillRing = { cx: 120, cy: 86, r: 46 }
export const RING_FILL = {
  mark: { x: 90, y: 56, size: 60 },
  ring: ringFillRing,
  ringBox: circleBox(ringFillRing, 4),
  strokeWidth: 6,
  circumference: 2 * Math.PI * ringFillRing.r,
  cometLength: 0.15,
  spin: {
    durationMs: 4000,
    delayMs: 0,
    easing: "linear",
    rest: 0,
    frames: [
      { at: 0, rotate: 0 },
      { at: 1, rotate: 360 },
    ],
  } satisfies Loop,
  check: { cx: 158, cy: 50, r: 11, d: "M-5 0 L-1.5 3.5 L5 -3.5" },
} as const

export function ringFillDashOffset(progress: number): number {
  const clamped = Math.min(1, Math.max(0, progress))
  return RING_FILL.circumference * (1 - clamped)
}

const forcedMark: MarkPlacement = { x: 80, y: 50, size: 80 }
const forcedDot = markDot(forcedMark)
export const FORCED_UPDATE = {
  mark: forcedMark,
  dot: forcedDot,
  attentionBox: circleBox(forcedDot, 2),
  attention: {
    durationMs: 1800,
    delayMs: 0,
    easing: "ease-out",
    rest: 0,
    frames: [
      { at: 0, scale: 1, opacity: 0.9 },
      { at: 1, scale: 2.8, opacity: 0 },
    ],
  } satisfies Loop,
  lock: {
    cx: 158,
    cy: 54,
    r: 13,
    body: { x: -5.5, y: -2, width: 11, height: 9, rx: 2 },
    shackle: "M-3.5 -2 V-4.5 A3.5 3.5 0 0 1 3.5 -4.5 V-2",
  },
} as const
