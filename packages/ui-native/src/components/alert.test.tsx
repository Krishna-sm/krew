import { impactAsync } from "expo-haptics"
import * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createHeightStore } from "../internal/bottom-sheet"
import { Alert } from "./alert"
import { BottomSheet } from "./bottom-sheet"
import { Typography } from "./typography"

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

const childrenOf = (node: Node) =>
  React.Children.toArray(node.props.children as React.ReactNode) as Node[]

beforeEach(() => {
  withHooks({ close, footerHeight: createHeightStore() })
})

afterEach(() => {
  if (internals) internals.H = null
  vi.clearAllMocks()
})

describe("Alert (Native)", () => {
  it("renders a BottomSheet with backdrop, handle, and body (no footer)", () => {
    const onOpenChange = vi.fn()
    const element = Alert({
      open: true,
      onOpenChange,
      title: "Discard changes?",
      description: "You have unsaved changes.",
      actions: [
        { children: "Cancel", variant: "secondary" },
        { children: "Discard", variant: "destructive" },
      ],
    }) as Node

    expect(element.type).toBe(BottomSheet)
    expect(element.props.open).toBe(true)
    expect(element.props.onOpenChange).toBe(onOpenChange)
    expect(element.props.dismissible).toBe(true)

    const kids = childrenOf(element)
    const backdrop = kids.find((k) => k.type === BottomSheet.Backdrop)
    const handle = kids.find((k) => k.type === BottomSheet.Handle)
    const body = kids.find((k) => k.type === BottomSheet.Body)
    const footer = kids.find((k) => k.type === BottomSheet.Footer)

    expect(backdrop).toBeDefined()
    expect(handle).toBeDefined()
    expect(body).toBeDefined()
    // Explicitly verify NO footer is used
    expect(footer).toBeUndefined()
  })

  it("renders brand, title, description, and actions inside body", () => {
    const BrandGraphic = <Typography>Logo</Typography>
    const element = Alert({
      open: true,
      onOpenChange: vi.fn(),
      brand: BrandGraphic,
      title: "Confirm action",
      description: "More info about this alert",
      actions: [{ children: "OK", variant: "primary" }],
    }) as Node

    const kids = childrenOf(element)
    const body = kids.find((k) => k.type === BottomSheet.Body)
    expect(body).toBeDefined()

    const bodyContent = childrenOf(body!)[0]
    expect(bodyContent).toBeDefined()
    expect(bodyContent!.props.testID).toBe("alert-root")

    const bodyKids = childrenOf(bodyContent!)
    const brandContainer = bodyKids.find(
      (k) => k.props.testID === "alert-brand"
    )
    const titleContainer = bodyKids.find(
      (k) => k.props.testID === "alert-title"
    )
    const descContainer = bodyKids.find(
      (k) => k.props.testID === "alert-description"
    )
    const actionsContainer = bodyKids.find(
      (k) => k.props.testID === "alert-actions"
    )

    expect(brandContainer).toBeDefined()
    expect(titleContainer).toBeDefined()
    expect(titleContainer?.props.children).toBe("Confirm action")
    expect(descContainer).toBeDefined()
    expect(descContainer?.props.children).toBe("More info about this alert")
    expect(actionsContainer).toBeDefined()
  })

  it("renders custom ReactNode title and description", () => {
    const CustomTitle = <Typography>Custom Heading</Typography>
    const CustomDesc = <Typography>Custom Body</Typography>

    const element = Alert({
      open: true,
      onOpenChange: vi.fn(),
      title: CustomTitle,
      description: CustomDesc,
    }) as Node

    const kids = childrenOf(element)
    const body = kids.find((k) => k.type === BottomSheet.Body)
    const bodyContent = childrenOf(body!)[0]
    expect(bodyContent).toBeDefined()
    const bodyKids = childrenOf(bodyContent!)

    const titleContainer = bodyKids.find(
      (k) => k.props.testID === "alert-title"
    )
    const descContainer = bodyKids.find(
      (k) => k.props.testID === "alert-description"
    )

    expect(titleContainer?.props.children).toBe(CustomTitle)
    expect(descContainer?.props.children).toBe(CustomDesc)
  })

  it("normalizes 'danger' variant to 'destructive' on buttons", () => {
    const handleDiscard = vi.fn()
    const element = Alert({
      open: true,
      onOpenChange: vi.fn(),
      title: "Delete item?",
      actions: [
        {
          children: "Delete",
          variant: "danger",
          onPress: handleDiscard,
        },
      ],
    }) as Node

    const kids = childrenOf(element)
    const body = kids.find((k) => k.type === BottomSheet.Body)
    const bodyContent = childrenOf(body!)[0]
    const bodyKids = childrenOf(bodyContent!)
    const actionsContainer = bodyKids.find(
      (k) => k.props.testID === "alert-actions"
    )
    expect(actionsContainer).toBeDefined()

    const buttons = childrenOf(actionsContainer!)
    expect(buttons.length).toBe(1)
    const btn = buttons[0]
    expect(btn).toBeDefined()
    expect(btn?.props.variant).toBe("destructive")
    expect(btn?.props.onPress).toBe(handleDiscard)
  })

  it("stacks actions in flex-col when more than 2 actions exist", () => {
    const element = Alert({
      open: true,
      onOpenChange: vi.fn(),
      title: "Options",
      actions: [
        { children: "Option 1" },
        { children: "Option 2" },
        { children: "Option 3" },
      ],
    }) as Node

    const kids = childrenOf(element)
    const body = kids.find((k) => k.type === BottomSheet.Body)
    const bodyContent = childrenOf(body!)[0]
    const bodyKids = childrenOf(bodyContent!)
    const actionsContainer = bodyKids.find(
      (k) => k.props.testID === "alert-actions"
    )
    expect(actionsContainer?.props.className).toContain("flex-col")

    const buttons = childrenOf(actionsContainer!)
    expect(buttons.length).toBe(3)
    buttons.forEach((btn) => {
      expect(btn.props.className).toContain("w-full")
    })
  })

  it("triggers haptic feedback when opening a destructive alert", () => {
    Alert({
      open: true,
      onOpenChange: vi.fn(),
      title: "Destructive alert",
      actions: [{ children: "Delete", variant: "destructive" }],
    })
    expect(impactAsync).toHaveBeenCalled()
  })

  it("does not trigger haptic feedback for non-destructive alerts", () => {
    Alert({
      open: true,
      onOpenChange: vi.fn(),
      title: "Info alert",
      actions: [{ children: "OK", variant: "primary" }],
    })
    expect(impactAsync).not.toHaveBeenCalled()
  })

  it("respects dismissible={false}", () => {
    const element = Alert({
      open: true,
      onOpenChange: vi.fn(),
      title: "Required update",
      dismissible: false,
    }) as Node

    expect(element.props.dismissible).toBe(false)
    const kids = childrenOf(element)
    const backdrop = kids.find((k) => k.type === BottomSheet.Backdrop)
    expect(backdrop?.props.dismissible).toBe(false)
  })
})
