import { NOTICE_VARIANTS } from "@krew/ui-shared/notice"
import * as React from "react"
import { AccessibilityInfo } from "react-native"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Notice, NOTICE_BACKGROUND_CLASSES, type NoticeProps } from "./notice"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

type Node = React.ReactElement<{
  children?: React.ReactNode
  testID?: string
  accessibilityLabel?: string
  accessibilityRole?: string
  className?: string
  color?: string
  name?: string
  onPress?: () => void
}>

beforeEach(() => {
  if (internals) {
    internals.H = { useEffect: (effect: () => void) => effect() }
  }
})

afterEach(() => {
  if (internals) internals.H = null
  vi.restoreAllMocks()
})

function render(props: NoticeProps): Node {
  return Notice(props) as Node
}

function find(node: React.ReactNode, testID: string): Node | undefined {
  if (!React.isValidElement(node)) return undefined
  const element = node as Node
  if (element.props.testID === testID) return element
  for (const child of React.Children.toArray(element.props.children)) {
    const found = find(child, testID)
    if (found) return found
  }
  return undefined
}

function findLabelled(node: React.ReactNode): Node | undefined {
  if (!React.isValidElement(node)) return undefined
  const element = node as Node
  if (element.props.accessibilityLabel) return element
  for (const child of React.Children.toArray(element.props.children)) {
    const found = findLabelled(child)
    if (found) return found
  }
  return undefined
}

describe("Notice (Native)", () => {
  it.each(NOTICE_VARIANTS)("renders the %s tint", (variant) => {
    const tree = render({ variant, description: "Message" })
    expect(tree.props.className).toContain(NOTICE_BACKGROUND_CLASSES[variant])
    expect(tree.props.className).toContain("rounded-button")
  })

  it("uses the alert role only for warning and danger", () => {
    expect(
      render({ variant: "danger", title: "x" }).props.accessibilityRole
    ).toBe("alert")
    expect(
      render({ variant: "warning", title: "x" }).props.accessibilityRole
    ).toBe("alert")
    expect(
      render({ variant: "success", title: "x" }).props.accessibilityRole
    ).toBe("summary")
  })

  it("labels the text with the variant, title and description", () => {
    const tree = render({
      variant: "warning",
      title: "Attendance not marked",
      description: "Regularize before payroll closes.",
    })
    expect(findLabelled(tree)?.props.accessibilityLabel).toBe(
      "Warning: Attendance not marked. Regularize before payroll closes."
    )
  })

  it("announces urgent notices when they appear, and not polite ones", () => {
    const announce = vi.spyOn(AccessibilityInfo, "announceForAccessibility")
    render({ variant: "success", title: "Saved" })
    expect(announce).not.toHaveBeenCalled()
    render({ variant: "danger", title: "Payroll sync failed" })
    expect(announce).toHaveBeenCalledWith("Error: Payroll sync failed")
  })

  it("draws the variant icon in the status color, or hides it", () => {
    const icon = find(render({ variant: "info", title: "x" }), "notice-icon")
    const glyph = React.Children.only(icon?.props.children) as Node
    expect(glyph.props.name).toBe("Info")
    expect(glyph.props.color).toBe("status-upcoming")
    expect(
      find(render({ variant: "info", title: "x", icon: false }), "notice-icon")
    ).toBeUndefined()
  })

  it("calls onDismiss from the Dismiss button", () => {
    const onDismiss = vi.fn()
    const tree = render({
      variant: "info",
      title: "New feature",
      dismissible: true,
      onDismiss,
    })
    const button = find(tree, "notice-dismiss")
    expect(button?.props.accessibilityLabel).toBe("Dismiss")
    button?.props.onPress?.()
    expect(onDismiss).toHaveBeenCalledOnce()
    expect(
      find(render({ variant: "info", title: "x" }), "notice-dismiss")
    ).toBe(undefined)
  })
})
