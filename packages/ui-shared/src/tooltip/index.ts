export const TOOLTIP_SIDES = ["top", "bottom", "left", "right"] as const
export type TooltipSide = (typeof TOOLTIP_SIDES)[number]

export const TOOLTIP_ALIGNS = ["start", "center", "end"] as const
export type TooltipAlign = (typeof TOOLTIP_ALIGNS)[number]

export const TOOLTIP_VARIANTS = ["default", "surface"] as const
export type TooltipVariant = (typeof TOOLTIP_VARIANTS)[number]

export const TOOLTIP_CONFIG = {
  side: "top",
  align: "center",
  sideOffset: 6,
  alignOffset: 0,
  collisionPadding: 8,
  arrowPadding: 6,
  delay: 10,
  closeDelay: 100,
  timeout: 300,
} as const

export const OPPOSITE_SIDES = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
} as const satisfies Record<TooltipSide, TooltipSide>

export type TooltipPlacement =
  | TooltipSide
  | `${TooltipSide}-${Exclude<TooltipAlign, "center">}`

export const TOOLTIP_PLACEMENTS = TOOLTIP_SIDES.flatMap((side) => [
  side,
  `${side}-start` as const,
  `${side}-end` as const,
])

export function parsePlacement(
  placement: TooltipPlacement = TOOLTIP_CONFIG.side
): {
  side: TooltipSide
  align: TooltipAlign
} {
  const [side, align] = placement.split("-") as [
    TooltipSide,
    TooltipAlign | undefined,
  ]
  return {
    side: side || TOOLTIP_CONFIG.side,
    align: align || TOOLTIP_CONFIG.align,
  }
}

export function toPlacement(
  side: TooltipSide,
  align: TooltipAlign = TOOLTIP_CONFIG.align
): TooltipPlacement {
  return align === "center" ? side : (`${side}-${align}` as TooltipPlacement)
}

export function getOppositeSide(side: TooltipSide): TooltipSide {
  return OPPOSITE_SIDES[side]
}

export const DEFAULT_TOOLTIP_SIDE_OFFSET = TOOLTIP_CONFIG.sideOffset
export const DEFAULT_TOOLTIP_ALIGN_OFFSET = TOOLTIP_CONFIG.alignOffset
export const DEFAULT_TOOLTIP_COLLISION_PADDING = TOOLTIP_CONFIG.collisionPadding
export const DEFAULT_TOOLTIP_ARROW_PADDING = TOOLTIP_CONFIG.arrowPadding
export const DEFAULT_TOOLTIP_DELAY = TOOLTIP_CONFIG.delay
export const DEFAULT_TOOLTIP_CLOSE_DELAY = TOOLTIP_CONFIG.closeDelay
export const DEFAULT_TOOLTIP_TIMEOUT = TOOLTIP_CONFIG.timeout
