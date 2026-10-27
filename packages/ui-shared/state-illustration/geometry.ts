export const ART = { width: 240, height: 180 } as const

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export interface CircleShape {
  cx: number
  cy: number
  r: number
}

export const ART_BOX: Box = { x: 0, y: 0, ...ART }

export const MARK = {
  size: 1024,
  radius: 224,
  glyph: {
    d: "M526 0L366 0L179-249L291-390L439-390L298-219L303-283L526 0M189 0L58 0L58-723L189-723Z",
    x: 281.5,
    y: 797.5,
    scale: 0.79,
  },
  dot: { cx: 439, cy: -484, r: 75 },
} as const

export interface MarkPlacement {
  x: number
  y: number
  size: number
}

export function markScale(mark: MarkPlacement): number {
  return mark.size / MARK.size
}

export function markPoint(
  mark: MarkPlacement,
  x: number,
  y: number
): { x: number; y: number } {
  const s = markScale(mark)
  return { x: mark.x + x * s, y: mark.y + y * s }
}

export function markDot(mark: MarkPlacement): CircleShape {
  const { glyph, dot } = MARK
  const center = markPoint(
    mark,
    glyph.x + dot.cx * glyph.scale,
    glyph.y + dot.cy * glyph.scale
  )
  return {
    cx: center.x,
    cy: center.y,
    r: dot.r * glyph.scale * markScale(mark),
  }
}

export const WORDMARK = {
  width: 2598,
  height: 933,
  glyph: {
    d: "M526 0L366 0L179-249L365-483L516-483L298-219L303-283L526 0M189 0L58 0L58-723L189-723 M701 0L570 0L570-483L701-483L701 0M701-267L650-301Q659-390 702-441.50Q745-493 826-493Q861-493 889-481.50Q917-470 940-444L858-350Q847-362 831.50-368Q816-374 796-374Q754-374 727.50-347.50Q701-321 701-267 M1204 10Q1128 10 1069-22.50Q1010-55 975.50-112Q941-169 941-242Q941-314 974.50-370.50Q1008-427 1066-460.50Q1124-494 1195-494Q1265-494 1318.50-462.50Q1372-431 1402.50-376.50Q1433-322 1433-253Q1433-240 1431.50-226.50Q1430-213 1426-196L1020-195L1020-293L1365-294L1312-253Q1310-296 1296.50-325Q1283-354 1257.50-369.50Q1232-385 1195-385Q1156-385 1127-367.50Q1098-350 1082.50-318.50Q1067-287 1067-244Q1067-200 1083.50-167.50Q1100-135 1131-117.50Q1162-100 1203-100Q1240-100 1270-112.50Q1300-125 1322-150L1399-73Q1364-32 1313.50-11Q1263 10 1204 10 M1731 0L1637 0L1456-483L1588-483L1706-132L1666-131L1787-483L1882-483L2003-131L1963-132L2081-483L2213-483L2033 0L1938 0L1816-334L1853-334",
    x: 100,
    y: 823,
  },
  dot: { cx: 2430, cy: 755, r: 68 },
} as const

export interface WordmarkPlacement {
  x: number
  y: number
  scale: number
}

export function wordmarkDot(wordmark: WordmarkPlacement): CircleShape {
  const { dot } = WORDMARK
  return {
    cx: wordmark.x + dot.cx * wordmark.scale,
    cy: wordmark.y + dot.cy * wordmark.scale,
    r: dot.r * wordmark.scale,
  }
}

export const DIGIT_FOUR = {
  d: "M25 455L265 0L415 0L169 455ZM25 535L25 455L75 416L579 416L579 535ZM357 703L357 255L491 255L491 703Z",
  height: 703,
} as const

export const SPARKLE_PATH =
  "M0 -10 Q2 -2 10 0 Q2 2 0 10 Q-2 2 -10 0 Q-2 -2 0 -10Z"

export function circleBox({ cx, cy, r }: CircleShape, pad = 0): Box {
  const half = r + pad
  return { x: cx - half, y: cy - half, width: half * 2, height: half * 2 }
}

export function holeDash(r: number): string {
  const circumference = 2 * Math.PI * r
  const dash = circumference / 14
  return `${dash * 0.56} ${dash * 0.44}`
}
