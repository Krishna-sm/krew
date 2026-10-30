export const POPOVER_SIDES = ["top", "bottom", "left", "right"] as const
export type PopoverSide = (typeof POPOVER_SIDES)[number]

export const POPOVER_ALIGNS = ["start", "center", "end"] as const
export type PopoverAlign = (typeof POPOVER_ALIGNS)[number]

export const POPOVER_CONFIG = {
  side: "bottom",
  align: "center",
  sideOffset: 8,
  alignOffset: 0,
  collisionPadding: 12,
  arrowPadding: 8,
} as const

export const OPPOSITE_SIDES = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
} as const satisfies Record<PopoverSide, PopoverSide>

export type PopoverPlacement =
  PopoverSide | `${PopoverSide}-${Exclude<PopoverAlign, "center">}`

export const POPOVER_PLACEMENTS = POPOVER_SIDES.flatMap((side) => [
  side,
  `${side}-start` as const,
  `${side}-end` as const,
])

export function parsePlacement(
  placement: PopoverPlacement = POPOVER_CONFIG.side
): {
  side: PopoverSide
  align: PopoverAlign
} {
  const [side, align] = placement.split("-") as [
    PopoverSide,
    PopoverAlign | undefined,
  ]
  return {
    side: side || POPOVER_CONFIG.side,
    align: align || POPOVER_CONFIG.align,
  }
}

export function toPlacement(
  side: PopoverSide,
  align: PopoverAlign = POPOVER_CONFIG.align
): PopoverPlacement {
  return align === "center" ? side : (`${side}-${align}` as PopoverPlacement)
}

export function getOppositeSide(side: PopoverSide): PopoverSide {
  return OPPOSITE_SIDES[side]
}

// Aliases for compatibility
export const DEFAULT_POPOVER_SIDE_OFFSET = POPOVER_CONFIG.sideOffset
export const DEFAULT_POPOVER_ALIGN_OFFSET = POPOVER_CONFIG.alignOffset
export const DEFAULT_POPOVER_COLLISION_PADDING = POPOVER_CONFIG.collisionPadding
export const DEFAULT_ARROW_PADDING = POPOVER_CONFIG.arrowPadding
