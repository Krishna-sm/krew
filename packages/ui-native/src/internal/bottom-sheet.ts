import * as React from "react"

export const SHEET_DISMISS_DISTANCE = 120
export const SHEET_FLICK_VELOCITY = 1000
export const SHEET_OVERLAY_OPACITY = 0.45
export const SHEET_REDUCED_MOTION_DURATION = 150
export const SHEET_MIN_SNAP_POINT = "25%"

/** Released below the lowest snap point: close past 120px or on a fast downward flick (design.md §8). */
export function shouldDismissSheet(dragBelowLowest: number, velocityY: number) {
  "worklet"
  return (
    dragBelowLowest > SHEET_DISMISS_DISTANCE || velocityY > SHEET_FLICK_VELOCITY
  )
}

/** Light haptic when the sheet settles on a different snap point, not on open or close. */
export function isSnapChange(previousIndex: number, nextIndex: number) {
  return previousIndex >= 0 && nextIndex >= 0 && previousIndex !== nextIndex
}

export interface HeightStore {
  get: () => number
  set: (height: number) => void
  subscribe: (listener: () => void) => () => void
}

/** Footer height lives outside React state so measuring it never re-renders the sheet mid-animation. */
export function createHeightStore(): HeightStore {
  let height = 0
  const listeners = new Set<() => void>()
  return {
    get: () => height,
    set: (next) => {
      if (next === height) return
      height = next
      listeners.forEach((listener) => listener())
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

export const BottomSheetBackdropSlot: React.FC<Record<string, unknown>> = () =>
  null
BottomSheetBackdropSlot.displayName = "BottomSheetBackdropSlot"

export const BottomSheetFooterSlot: React.FC<Record<string, unknown>> = () =>
  null
BottomSheetFooterSlot.displayName = "BottomSheetFooterSlot"

export interface SheetParts {
  backdrop: React.ReactElement<{ dismissible?: boolean }> | null
  handle: React.ReactElement<{ className?: string }> | null
  header: React.ReactElement | null
  footer: React.ReactElement<{
    className?: string
    children?: React.ReactNode
  }> | null
  content: React.ReactNode[]
}

function isSlotMatch(
  child: React.ReactNode,
  name: string,
  fallbackFn?: unknown
): boolean {
  if (!React.isValidElement(child)) return false
  if (fallbackFn && child.type === fallbackFn) return true
  const fn = child.type as { displayName?: string; name?: string }
  return fn?.displayName === name || fn?.name === name
}

/**
 * Gorhom renders backdrop, handle and footer through props, so lift them out of the children.
 * The header rides in the handle slot: gorhom sizes a content-fit sheet as handle + scroll content,
 * so a header outside the handle would be clipped.
 */
export function partitionSheetChildren(children: React.ReactNode): SheetParts {
  const parts: SheetParts = {
    backdrop: null,
    handle: null,
    header: null,
    footer: null,
    content: [],
  }
  React.Children.forEach(children, (child) => {
    if (isSlotMatch(child, "BottomSheetBackdropSlot", BottomSheetBackdropSlot))
      parts.backdrop = child as React.ReactElement<{ dismissible?: boolean }>
    else if (isSlotMatch(child, "BottomSheetHandle"))
      parts.handle = child as React.ReactElement<{ className?: string }>
    else if (isSlotMatch(child, "BottomSheetHeader"))
      parts.header = child as React.ReactElement
    else if (isSlotMatch(child, "BottomSheetFooterSlot", BottomSheetFooterSlot))
      parts.footer = child as React.ReactElement<{
        className?: string
        children?: React.ReactNode
      }>
    else parts.content.push(child)
  })
  return parts
}
