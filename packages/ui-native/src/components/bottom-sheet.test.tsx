import { colors, springs } from "@krew/ui-shared/tokens"
import { impactAsync } from "expo-haptics"
import * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { internal } from "../__mocks__/gorhom-bottom-sheet"
import { reducedMotion } from "../__mocks__/react-native-reanimated"
import {
  createHeightStore,
  isSnapChange,
  partitionSheetChildren,
  SHEET_OVERLAY_OPACITY,
  shouldDismissSheet,
} from "../internal/bottom-sheet"
import { BottomSheet } from "./bottom-sheet"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

const close = vi.fn()

function withHooks(context: Record<string, unknown> | null) {
  if (internals) {
    internals.H = {
      useRef: <T,>(val: T) => ({ current: val }),
      useState: (init: unknown) => [
        typeof init === "function" ? init() : init,
        vi.fn(),
      ],
      useEffect: (effect: () => void) => effect(),
      useSyncExternalStore: (_subscribe: unknown, get: () => unknown) => get(),
      useCallback: <T,>(fn: T) => fn,
      useMemo: <T,>(fn: () => T) => fn(),
      useContext: () => context,
    }
  }
}

type Node = React.ReactElement<Record<string, unknown>>
type Render = (props: Record<string, unknown>) => Node

const render = (node: Node) => (node.type as Render)(node.props)
const childrenOf = (node: Node) =>
  React.Children.toArray(node.props.children as React.ReactNode) as Node[]

function renderSheet(
  props: Partial<React.ComponentProps<typeof BottomSheet>> = {}
) {
  return BottomSheet({
    open: true,
    snapPoints: ["25%", "50%", "90%"],
    children: [
      <BottomSheet.Header key="h">
        <BottomSheet.Title>Filters</BottomSheet.Title>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>,
      <BottomSheet.Body key="b" />,
      <BottomSheet.Footer key="f">Apply</BottomSheet.Footer>,
    ],
    ...props,
  }) as Node
}

beforeEach(() => {
  withHooks({ close, footerHeight: createHeightStore() })
})

afterEach(() => {
  if (internals) internals.H = null
  reducedMotion.enabled = false
  vi.clearAllMocks()
})

describe("shouldDismissSheet", () => {
  it("closes only past 120px below the lowest snap point", () => {
    expect(shouldDismissSheet(120, 0)).toBe(false)
    expect(shouldDismissSheet(121, 0)).toBe(true)
  })

  it("closes on a fast downward flick even when the drag is short", () => {
    expect(shouldDismissSheet(30, 1400)).toBe(true)
    expect(shouldDismissSheet(30, -1400)).toBe(false)
  })
})

describe("isSnapChange", () => {
  it("fires between snap points but not on open or close", () => {
    expect(isSnapChange(-1, 0)).toBe(false)
    expect(isSnapChange(0, 1)).toBe(true)
    expect(isSnapChange(1, 1)).toBe(false)
    expect(isSnapChange(1, -1)).toBe(false)
  })
})

describe("drag release", () => {
  // Mock detents are y positions: 600 is the lowest snap point, 800 is closed.
  function release(position: number, velocityY = 0) {
    internal.animatedPosition.value = position
    const handlers = (
      renderSheet().props.gestureEventsHandlersHook as () => {
        handleOnEnd: (source: number, payload: { velocityY: number }) => void
      }
    )()
    handlers.handleOnEnd(0, { velocityY })
  }

  beforeEach(() => {
    internal.animateToPosition = vi.fn()
    internal.defaultOnEnd = vi.fn()
  })

  it("closes after a slow drag more than 120px below the lowest snap point", () => {
    release(600 + 121)
    expect(internal.animateToPosition).toHaveBeenCalledWith(800, 2, 0)
  })

  it("springs back to the lowest snap point on a short slow drag", () => {
    release(600 + 100)
    expect(internal.animateToPosition).toHaveBeenCalledWith(600, 2, 0)
  })

  it("closes on a fast flick below the lowest snap point", () => {
    release(600 + 40, 1400)
    expect(internal.animateToPosition).toHaveBeenCalledWith(800, 2, 700)
  })

  it("never closes from a flick when drag-to-close is disabled", () => {
    internal.enablePanDownToClose = false
    release(600 + 40, 1400)
    internal.enablePanDownToClose = true
    expect(internal.animateToPosition).not.toHaveBeenCalled()
    expect(internal.defaultOnEnd).toHaveBeenCalledOnce()
  })

  it("leaves snapping between snap points to gorhom", () => {
    release(300)
    expect(internal.animateToPosition).not.toHaveBeenCalled()
    expect(internal.defaultOnEnd).toHaveBeenCalledOnce()
  })
})

describe("partitionSheetChildren", () => {
  it("lifts backdrop, handle, header and footer out of the content", () => {
    const parts = partitionSheetChildren([
      <BottomSheet.Backdrop key="b" dismissible={false} />,
      <BottomSheet.Handle key="h" />,
      <BottomSheet.Header key="hd" />,
      <BottomSheet.Body key="bd" />,
      <BottomSheet.Footer key="f">Save</BottomSheet.Footer>,
    ])
    expect(parts.backdrop?.props.dismissible).toBe(false)
    expect(parts.handle).not.toBeNull()
    expect(parts.header).not.toBeNull()
    expect(parts.footer?.props.children).toBe("Save")
    expect(parts.content).toHaveLength(1)
  })
})

describe("BottomSheet (Native)", () => {
  it("passes snap points to gorhom and animates with FluidSpring", () => {
    const sheet = renderSheet()
    expect(sheet.props.snapPoints).toEqual(["25%", "50%", "90%"])
    expect(sheet.props.enableDynamicSizing).toBe(false)
    expect(sheet.props.enablePanDownToClose).toBe(true)
    expect(sheet.props.animationConfigs).toEqual({
      type: "spring",
      ...springs.fluid,
    })
  })

  it("moves above the keyboard, restores on keyboard hide, and dismisses the keyboard on drag", () => {
    const sheet = renderSheet()
    expect(sheet.props.keyboardBehavior).toBe("interactive")
    expect(sheet.props.keyboardBlurBehavior).toBe("restore")
    expect(sheet.props.android_keyboardInputMode).toBe("adjustResize")
    expect(sheet.props.enableBlurKeyboardOnGesture).toBe(true)
  })

  it("stacks a nested sheet over its parent instead of hiding the parent", () => {
    expect(renderSheet().props.stackBehavior).toBe("push")
  })

  it("opens at and rests only at the content height when no snap points are given", () => {
    const sheet = renderSheet({ snapPoints: undefined, initialSnapIndex: 2 })
    expect(sheet.props.enableDynamicSizing).toBe(true)
    expect(sheet.props.snapPoints).toBeUndefined()
    expect(sheet.props.index).toBe(0)
  })

  it("opens at the given snap index when snap points are set", () => {
    expect(renderSheet({ initialSnapIndex: 2 }).props.index).toBe(2)
  })

  it("renders the header in the handle slot so content-fit sheets count its height", () => {
    const slot = (renderSheet().props.handleComponent as Render)({})
    const [handle, header] = childrenOf(slot)
    expect(handle?.type).toBe(BottomSheet.Handle)
    expect(header?.type).toBe(BottomSheet.Header)
  })

  it("swaps the spring for a 150ms timing when Reduce Motion is on", () => {
    reducedMotion.enabled = true
    expect(renderSheet().props.animationConfigs).toEqual({
      type: "timing",
      duration: 150,
    })
  })

  it("dims with the overlay token at 45% and no blur", () => {
    const renderBackdrop = renderSheet().props.backdropComponent as Render
    const gorhomBackdrop = render(renderBackdrop({ style: {} }))
    expect(gorhomBackdrop.props.opacity).toBe(SHEET_OVERLAY_OPACITY)
    expect(gorhomBackdrop.props.pressBehavior).toBe("close")
    expect(gorhomBackdrop.props.style).toContainEqual({
      backgroundColor: colors.overlay.light,
    })
    expect(gorhomBackdrop.props.blurIntensity).toBeUndefined()
  })

  it("locks the backdrop and drag-to-close when not dismissible", () => {
    const sheet = renderSheet({ dismissible: false })
    expect(sheet.props.enablePanDownToClose).toBe(false)
    const backdrop = render(
      (sheet.props.backdropComponent as Render)({ style: {} })
    )
    expect(backdrop.props.pressBehavior).toBe("none")
  })

  it("draws a 36x4 border-colored handle 8px from the top", () => {
    const slot = (renderSheet().props.handleComponent as Render)({})
    const handle = render(childrenOf(slot)[0] as Node)
    expect(handle.props.className).toContain("pt-2")
    expect(handle.props.accessibilityRole).toBe("adjustable")
    const pill = childrenOf(handle)[0] as Node
    expect(pill.props.className).toContain("h-1")
    expect(pill.props.className).toContain("w-9")
    expect(pill.props.className).toContain("bg-border")
  })

  it("rounds the top corners with the sheet radius on the surface token", () => {
    const background = render(
      React.createElement(renderSheet().props.backgroundComponent as Render, {
        style: {},
      })
    )
    expect(background.props.className).toContain("rounded-t-sheet")
    expect(background.props.className).toContain("bg-surface")
    expect(background.props.className).toContain("border-border")
  })

  it("renders the title as a heading-20 header", () => {
    const title = render(<BottomSheet.Title>Filters</BottomSheet.Title>)
    expect(title.props.variant).toBe("heading-20")
    expect(title.props.accessibilityRole).toBe("header")
  })

  it("closes from a labelled 32px close button", () => {
    const button = render(<BottomSheet.CloseButton />)
    expect(button.props.accessibilityLabel).toBe("Close")
    expect(button.props.accessibilityRole).toBe("button")
    expect(button.props.className).toContain("size-8")
    expect(button.props.className).toContain("rounded-chip")
    ;(button.props.onPress as () => void)()
    expect(close).toHaveBeenCalledOnce()
  })

  it("plays a light haptic only when moving between snap points", () => {
    const onChange = renderSheet().props.onChange as (index: number) => void
    onChange(0)
    expect(impactAsync).not.toHaveBeenCalled()
    onChange(2)
    expect(impactAsync).toHaveBeenCalledWith("light")
  })

  it("reports a gesture or backdrop dismissal through onOpenChange", () => {
    const onOpenChange = vi.fn()
    const sheet = renderSheet({ onOpenChange })
    ;(sheet.props.onDismiss as () => void)()
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("throws when subcomponents are used outside a sheet", () => {
    withHooks(null)
    expect(() => render(<BottomSheet.CloseButton />)).toThrow(
      "[BottomSheet] Subcomponents must be used within a <BottomSheet>."
    )
  })
})

describe("createHeightStore", () => {
  it("notifies subscribers only when the height changes", () => {
    const store = createHeightStore()
    const listener = vi.fn()
    const unsubscribe = store.subscribe(listener)
    store.set(72)
    store.set(72)
    expect(store.get()).toBe(72)
    expect(listener).toHaveBeenCalledOnce()
    unsubscribe()
    store.set(0)
    expect(listener).toHaveBeenCalledOnce()
  })
})
