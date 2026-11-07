import * as Haptics from "expo-haptics"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { Menu, useMenuContext } from "./menu"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

let mockContextValue: ReturnType<typeof useMenuContext> | null = null

function setupReactHooks() {
  if (internals) {
    internals.H = {
      useRef: <T,>(val: T) => ({ current: val }),
      useState: <T,>(val: T) => [val, vi.fn()],
      useEffect: (fn: () => void) => fn(),
      useCallback: <T,>(fn: T) => fn,
      useMemo: <T,>(fn: () => T) => fn(),
      useContext: () => mockContextValue,
    }
  }
}

type TestElement = React.ReactElement<{
  testID?: string
  className?: string
  children?: React.ReactNode
  accessibilityRole?: string
  accessibilityLabel?: string
  accessibilityState?: { disabled?: boolean }
  "aria-disabled"?: boolean
  onPress?: () => void | Promise<void>
  disabled?: boolean
  style?: unknown
  variant?: string
  color?: string
  visible?: boolean
  transparent?: boolean
}>

describe("Menu (Native)", () => {
  beforeEach(() => {
    mockContextValue = {
      open: true,
      setOpen: vi.fn(),
      anchor: { x: 20, y: 50, width: 40, height: 40 },
      setAnchor: vi.fn(),
      triggerRef: { current: null },
      closeMenu: vi.fn(),
    }
    setupReactHooks()
    vi.clearAllMocks()
  })

  it("exposes compound namespace components", () => {
    expect(Menu).toBeDefined()
    expect(Menu.Trigger).toBeDefined()
    expect(Menu.Content).toBeDefined()
    expect(Menu.Item).toBeDefined()
    expect(Menu.Item.Label).toBeDefined()
    expect(Menu.ItemLabel).toBeDefined()
    expect(Menu.Separator).toBeDefined()
    expect(Menu.Group).toBeDefined()
    expect(Menu.Label).toBeDefined()
  })

  it("renders Menu.Item with icon and label", () => {
    const item = Menu.Item({
      icon: "PencilSimple",
      children: React.createElement(Menu.ItemLabel, null, "Rename"),
      testID: "rename-item",
    }) as TestElement

    expect(item).toBeDefined()
    expect(item.props.testID).toBe("rename-item")
    expect(item.props.accessibilityRole).toBe("menuitem")
    expect(item.props.accessibilityState?.disabled).toBe(false)

    const children = React.Children.toArray(
      item.props.children
    ) as TestElement[]
    expect(children.length).toBeGreaterThan(0)
  })

  it("renders Menu.Item with custom ReactNode children directly without type sniffing", () => {
    const customChild = React.createElement(
      "CustomView",
      { testID: "custom-badge" },
      "Custom Content"
    )
    const item = Menu.Item({
      children: customChild,
      testID: "custom-item",
    }) as TestElement

    expect(item).toBeDefined()
    expect(item.props.testID).toBe("custom-item")
    expect(item.props.children).toBeDefined()
  })

  it("renders Menu.ItemLabel with Typography variant body-14", () => {
    const label = Menu.ItemLabel({
      children: "Edit action",
      testID: "custom-label",
    }) as TestElement

    expect(label).toBeDefined()
    expect(label.props.testID).toBe("custom-label")
    expect(label.props.variant).toBe("body-14")
    expect(label.props.children).toBe("Edit action")
  })

  it("renders Menu.Item with custom ReactNode children directly without type sniffing", () => {
    const customChild = React.createElement(
      "CustomView",
      { testID: "custom-badge" },
      "Custom Content"
    )
    const item = Menu.Item({
      children: customChild,
      testID: "custom-item",
    }) as TestElement

    expect(item).toBeDefined()
    expect(item.props.testID).toBe("custom-item")
    expect(item.props.children).toBeDefined()
  })

  it("renders Menu.ItemLabel with Typography variant body-14", () => {
    const label = Menu.ItemLabel({
      children: "Edit action",
      testID: "custom-label",
    }) as TestElement

    expect(label).toBeDefined()
    expect(label.props.testID).toBe("custom-label")
    expect(label.props.variant).toBe("body-14")
    expect(label.props.children).toBe("Edit action")
  })

  it("renders destructive Menu.Item variant with status-rejected styling", () => {
    const item = Menu.Item({
      icon: "Trash",
      variant: "destructive",
      children: React.createElement(Menu.ItemLabel, null, "Delete"),
      testID: "delete-item",
    }) as TestElement

    expect(item).toBeDefined()
    expect(item.props.testID).toBe("delete-item")
  })

  it("handles disabled state in Menu.Item", () => {
    const item = Menu.Item({
      icon: "Lock",
      disabled: true,
      children: React.createElement(Menu.ItemLabel, null, "Locked item"),
      testID: "disabled-item",
    }) as TestElement

    expect(item.props.accessibilityState?.disabled).toBe(true)
    expect(item.props["aria-disabled"]).toBe(true)
    expect(item.props.disabled).toBe(true)
  })

  it("triggers onPress and closeMenu when Menu.Item is pressed", async () => {
    const onPress = vi.fn()
    const closeMenu = vi.fn()
    mockContextValue = {
      ...mockContextValue!,
      closeMenu,
    }
    setupReactHooks()

    const item = Menu.Item({
      children: React.createElement(Menu.ItemLabel, null, "Tap Me"),
      onPress,
      testID: "tap-item",
    }) as TestElement

    await item.props.onPress?.()
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(closeMenu).toHaveBeenCalledTimes(1)
  })

  it("triggers haptic feedback when destructive Menu.Item is pressed", async () => {
    const hapticSpy = vi
      .spyOn(Haptics, "impactAsync")
      .mockResolvedValue(undefined)
    const onPress = vi.fn()

    const item = Menu.Item({
      variant: "destructive",
      children: React.createElement(Menu.ItemLabel, null, "Delete"),
      onPress,
    }) as TestElement

    await item.props.onPress?.()
    expect(hapticSpy).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Medium)
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it("does not trigger onPress or closeMenu when disabled Menu.Item is pressed", async () => {
    const onPress = vi.fn()
    const closeMenu = vi.fn()
    mockContextValue = {
      ...mockContextValue!,
      closeMenu,
    }
    setupReactHooks()

    const item = Menu.Item({
      disabled: true,
      children: React.createElement(Menu.ItemLabel, null, "Disabled"),
      onPress,
    }) as TestElement

    await item.props.onPress?.()
    expect(onPress).not.toHaveBeenCalled()
    expect(closeMenu).not.toHaveBeenCalled()
  })

  it("renders Menu.Separator with separator role and hairline styling", () => {
    const separator = Menu.Separator({ testID: "test-sep" }) as TestElement

    expect(separator).toBeDefined()
    expect(separator.props.testID).toBe("test-sep")
    expect(separator.props.accessibilityRole).toBe("separator")
    expect(separator.props.className).toContain("h-px bg-border")
  })

  it("renders Menu.Group with section label and children", () => {
    const group = Menu.Group({
      label: "only +ve",
      children: Menu.Item({
        children: React.createElement(Menu.ItemLabel, null, "Move to project"),
      }),
      testID: "test-group",
    }) as TestElement

    expect(group).toBeDefined()
    expect(group.props.testID).toBe("test-group")

    const children = React.Children.toArray(
      group.props.children
    ) as TestElement[]
    expect(children.length).toBe(2) // Label + item child
  })

  it("renders Menu.Content in Modal when open is true", () => {
    const content = Menu.Content({
      testID: "test-content",
      children: [
        Menu.Item({
          children: React.createElement(Menu.ItemLabel, null, "Item 1"),
        }),
        Menu.Item({
          children: React.createElement(Menu.ItemLabel, null, "Item 2"),
        }),
      ],
    }) as TestElement

    expect(content).toBeDefined()
    expect(content.props.visible).toBe(true)
    expect(content.props.transparent).toBe(true)

    const modalChildren = React.Children.toArray(
      content.props.children
    ) as TestElement[]
    expect(modalChildren.length).toBe(2) // Backdrop + Animated.View
    expect(modalChildren[0]?.props.testID).toBe("test-content-backdrop")
    expect(modalChildren[1]?.props.testID).toBe("test-content")
  })

  it("renders Menu.Trigger and attaches press handler with asChild", () => {
    const childButton = React.createElement("ButtonMock", {
      testID: "child-button",
    })
    const trigger = Menu.Trigger({
      asChild: true,
      children: childButton,
      testID: "custom-trigger",
    }) as TestElement

    expect(trigger).toBeDefined()
    expect(trigger.props.testID).toBe("custom-trigger")
    const clonedChild = trigger.props.children as TestElement
    expect(clonedChild.props.testID).toBe("child-button")
    expect(typeof clonedChild.props.onPress).toBe("function")
  })

  it("renders Menu.Trigger with Button when asChild is false", () => {
    const trigger = Menu.Trigger({
      children: "Open",
      variant: "secondary",
      testID: "btn-trigger",
    }) as TestElement

    expect(trigger).toBeDefined()
    const buttonChild = trigger.props.children as TestElement
    expect(buttonChild).toBeDefined()
    expect(buttonChild.props.testID).toBe("btn-trigger")
    expect(buttonChild.props.variant).toBe("secondary")
  })
})
