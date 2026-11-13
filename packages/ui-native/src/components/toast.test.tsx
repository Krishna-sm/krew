import { TOAST_EXIT_DURATION } from "@krew/ui-shared/toast"
import { colors } from "@krew/ui-shared/tokens"
import * as React from "react"
import { AccessibilityInfo } from "react-native"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  edgeOffset,
  inverseColors,
  isSwipeDismiss,
  swipeTranslation,
  TOAST_EDGE_GAP,
  TOAST_SWIPE_DISTANCE,
  toastAnnouncement,
} from "../internal/toast"
import { toast, Toaster } from "./toast"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

const cleanups: Array<() => void> = []

beforeEach(() => {
  vi.useFakeTimers()
  if (internals) {
    internals.H = {
      useState: (init: unknown) => [
        typeof init === "function" ? init() : init,
        vi.fn(),
      ],
      useEffect: (effect: () => void | (() => void)) => {
        const cleanup = effect()
        if (cleanup) cleanups.push(cleanup)
      },
      useSyncExternalStore: (_subscribe: unknown, get: () => unknown) => get(),
      useCallback: <T,>(fn: T) => fn,
      useMemo: <T,>(fn: () => T) => fn(),
      useRef: <T,>(current: T) => ({ current }),
      useContext: () => null,
    }
  }
})

afterEach(() => {
  cleanups.splice(0).forEach((cleanup) => cleanup())
  toast.dismiss()
  vi.advanceTimersByTime(TOAST_EXIT_DURATION)
  if (internals) internals.H = null
  vi.useRealTimers()
  vi.restoreAllMocks()
})

type Node = React.ReactElement<Record<string, unknown>>

function render(node: React.ReactNode): React.ReactNode {
  if (Array.isArray(node)) return node.map(render)
  if (!React.isValidElement(node)) return node
  const element = node as Node
  if (typeof element.type === "function") {
    const component = element.type as (props: unknown) => React.ReactNode
    return render(component(element.props))
  }
  const children = element.props.children as React.ReactNode
  return React.cloneElement(
    element,
    undefined,
    ...React.Children.toArray(children).map(render)
  )
}

function findAll(node: React.ReactNode, match: (n: Node) => boolean): Node[] {
  if (Array.isArray(node)) return node.flatMap((n) => findAll(n, match))
  if (!React.isValidElement(node)) return []
  const element = node as Node
  const nested = React.Children.toArray(
    element.props.children as React.ReactNode
  ).flatMap((child) => findAll(child, match))
  return match(element) ? [element, ...nested] : nested
}

const byTestId = (tree: React.ReactNode, id: string) =>
  findAll(tree, (n) => n.props.testID === id)

const textOf = (node: React.ReactNode): string => {
  if (typeof node === "string") return node
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (!React.isValidElement(node)) return ""
  return textOf((node as Node).props.children as React.ReactNode)
}

const renderToaster = () => render(<Toaster />)

const cards = (tree: React.ReactNode) =>
  findAll(
    tree,
    (n) =>
      typeof n.props.testID === "string" &&
      (n.props.testID as string).startsWith("toast-toast-")
  )

const labelled = (tree: React.ReactNode, label: string) =>
  findAll(tree, (n) => n.props.accessibilityLabel === label)

const pressables = (tree: React.ReactNode, label: string) =>
  findAll(
    tree,
    (n) => n.type === "RNPressable" && n.props.accessibilityLabel === label
  )

describe("Toaster (Native)", () => {
  it("never blocks the screen behind it", () => {
    toast("Punch-in saved")
    const tree = renderToaster()
    const [root] = byTestId(tree, "toaster")
    expect(root?.props.pointerEvents).toBe("box-none")
    for (const position of ["top", "bottom"]) {
      expect(byTestId(tree, `toast-stack-${position}`)[0]?.props).toMatchObject(
        { pointerEvents: "box-none" }
      )
    }
    expect(cards(tree)[0]?.props.pointerEvents).toBe("auto")
  })

  it("renders the title, and an icon only for a variant", () => {
    toast("Copied to clipboard")
    toast.success("Leave request sent")
    const [older, newest] = cards(renderToaster())
    expect(textOf(newest)).toContain("Leave request sent")
    expect(byTestId(newest, "toast-icon")).toHaveLength(1)
    expect(textOf(older)).toContain("Copied to clipboard")
    expect(byTestId(older, "toast-icon")).toHaveLength(0)
  })

  it("shows one toast at a time: a new one replaces the old in place", () => {
    toast("First")
    toast("Second")
    const [old, current] = cards(renderToaster())
    expect(textOf(current)).toContain("Second")
    expect(current?.props.pointerEvents).toBe("auto")
    expect(old?.props.pointerEvents).toBe("none")
    expect(old?.props.style).toContainEqual(
      expect.objectContaining({ position: "absolute", bottom: 0 })
    )
    vi.advanceTimersByTime(TOAST_EXIT_DURATION)
    expect(cards(renderToaster()).map(textOf)).toEqual([
      expect.stringContaining("Second"),
    ])
  })

  it("colors the text with the inverted palette, not a theme class", () => {
    toast.success("Leave request sent")
    const [title] = findAll(
      renderToaster(),
      (n) => n.type === "RNText" && textOf(n) === "Leave request sent"
    )
    expect(title?.props.className).toBeUndefined()
    expect(title?.props.style).toContainEqual(
      expect.objectContaining({ color: colors.text.dark })
    )
  })

  it("announces the variant, title and description once per toast", () => {
    const announce = vi.spyOn(AccessibilityInfo, "announceForAccessibility")
    toast.success("Copied", { description: "Ready to paste." })
    renderToaster()
    expect(announce).toHaveBeenCalledWith("Success: Copied. Ready to paste.")
  })

  it("marks an error as an alert", () => {
    toast.error("Could not save changes")
    const tree = renderToaster()
    const [summary] = labelled(tree, "Error: Could not save changes")
    expect(summary?.props.accessibilityRole).toBe("alert")
  })

  it("indents the description under the title when there is an icon", () => {
    toast.info("Sync", { description: "Every 15 minutes" })
    const tree = renderToaster()
    const [description] = findAll(
      tree,
      (n) => n.type === "RNText" && textOf(n) === "Every 15 minutes"
    )
    expect(description?.props.style).toContainEqual(
      expect.objectContaining({ paddingLeft: 32 })
    )
  })

  it("shows a spinner while loading, then the result in the same toast", () => {
    const id = toast.loading("Saving")
    let tree = renderToaster()
    expect(byTestId(tree, "toast-icon")[0]?.type).toBe("RNActivityIndicator")
    expect(labelled(tree, "Loading: Saving")[0]?.props).toMatchObject({
      accessibilityState: { busy: true },
    })
    expect(pressables(tree, "Dismiss")).toHaveLength(0)

    toast.success("Saved", { id })
    tree = renderToaster()
    expect(cards(tree)).toHaveLength(1)
    expect(byTestId(tree, "toast-icon")[0]?.type).not.toBe(
      "RNActivityIndicator"
    )
    expect(labelled(tree, "Success: Saved")).toHaveLength(1)
  })

  it("runs the action once and closes the toast", () => {
    const onClick = vi.fn()
    toast("Leave withdrawn", { action: { label: "Undo", onClick } })
    const [undo] = pressables(renderToaster(), "Undo")
    const press = undo?.props.onPress as () => void
    press()
    press()
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("closes from the Dismiss button and from the screen reader escape", () => {
    toast("Draft saved", { dismissible: true })
    let tree = renderToaster()
    ;(pressables(tree, "Dismiss")[0]?.props.onPress as () => void)()
    vi.advanceTimersByTime(TOAST_EXIT_DURATION)
    expect(cards(renderToaster())).toHaveLength(0)

    toast("Escapable")
    tree = renderToaster()
    ;(
      labelled(tree, "Escapable")[0]?.props.onAccessibilityEscape as () => void
    )()
    vi.advanceTimersByTime(TOAST_EXIT_DURATION)
    expect(cards(renderToaster())).toHaveLength(0)
  })
})

describe("toast helpers", () => {
  it("inverts the palette: dark tokens on a light screen and back", () => {
    expect(inverseColors("light").surface).toBe(colors.bg.dark)
    expect(inverseColors("dark").surface).toBe(colors.bg.light)
    expect(inverseColors("dark").icon("error")).toBe(
      colors["status-rejected"].light
    )
  })

  it("reads the title alone for a neutral toast", () => {
    expect(
      toastAnnouncement({
        id: "a",
        variant: "neutral",
        title: "Copied",
        duration: 4000,
        dismissible: false,
        closing: false,
      })
    ).toBe("Copied")
  })

  it("only lets a toast move toward its own edge", () => {
    expect(swipeTranslation("bottom", 5, -30)).toEqual({ x: 5, y: 0 })
    expect(swipeTranslation("bottom", 0, 30)).toEqual({ x: 0, y: 30 })
    expect(swipeTranslation("top", 0, 30)).toEqual({ x: 0, y: 0 })
  })

  it("dismisses on a swipe toward the edge or sideways", () => {
    const still = {
      translationX: 0,
      translationY: 0,
      velocityX: 0,
      velocityY: 0,
    }
    const far = TOAST_SWIPE_DISTANCE
    expect(isSwipeDismiss("bottom", { ...still, translationY: far })).toBe(true)
    expect(isSwipeDismiss("bottom", { ...still, translationY: -far })).toBe(
      false
    )
    expect(isSwipeDismiss("top", { ...still, translationY: -far })).toBe(true)
    expect(isSwipeDismiss("top", { ...still, translationX: -far })).toBe(true)
    expect(isSwipeDismiss("top", still)).toBe(false)
  })

  it("keeps bottom toasts above the keyboard and the home indicator", () => {
    const insets = { top: 47, bottom: 34 }
    expect(edgeOffset("top", insets, 300)).toBe(47 + TOAST_EDGE_GAP)
    expect(edgeOffset("bottom", insets, 0)).toBe(34 + TOAST_EDGE_GAP)
    expect(edgeOffset("bottom", insets, 300)).toBe(300 + TOAST_EDGE_GAP)
  })
})
