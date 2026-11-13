import * as Haptics from "expo-haptics"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { TabBar, type TabBarItem, type TabBarProps } from "./tab-bar"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

function setupReactHooks() {
  if (internals) {
    internals.H = {
      useRef: <T,>(val: T) => ({ current: val }),
      useState: <T,>(val: T) => [val, vi.fn()],
      useEffect: vi.fn(),
      useCallback: (fn: unknown) => fn,
      useMemo: (fn: () => unknown) => fn(),
    }
  }
}

type TestElement = React.ReactElement<{
  testID?: string
  className?: string
  children?: React.ReactNode
  accessibilityRole?: string
  accessibilityLabel?: string
  accessibilityState?: { selected?: boolean }
  onPress?: () => void
  onLongPress?: () => void
  onPressIn?: () => void
  onPressOut?: () => void
  style?: unknown
  item?: TabBarItem
  active?: boolean
  onSelect?: (key: string) => void
}>

const mockItems: TabBarItem[] = [
  {
    key: "home",
    label: "Home",
    icon: ({ active, color }) =>
      React.createElement("IconMock", { name: "home", active, color }),
  },
  {
    key: "settings",
    label: "Settings",
    badge: 3,
    icon: ({ active, color }) =>
      React.createElement("IconMock", { name: "settings", active, color }),
  },
]

function renderTabBar(props: TabBarProps) {
  setupReactHooks()
  return TabBar(props) as TestElement
}

describe("TabBar (Native)", () => {
  beforeEach(() => {
    setupReactHooks()
    vi.clearAllMocks()
  })

  it("renders container and sliding indicator with proper accessibility", () => {
    const onSelect = vi.fn()
    const element = renderTabBar({
      items: mockItems,
      activeKey: "home",
      onSelect,
      bottomInset: 16,
    })

    expect(element.props.testID).toBe("tab-bar")
    expect(element.props.accessibilityRole).toBe("tablist")

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]

    const indicator = children.find(
      (child) => child.props?.testID === "tab-bar-indicator"
    )
    expect(indicator).toBeDefined()

    const tabButtons = children.filter(
      (child) => child.props?.item !== undefined
    )
    expect(tabButtons.length).toBe(2)
    expect(tabButtons[0]?.props.active).toBe(true)
    expect(tabButtons[0]?.props.item?.key).toBe("home")
    expect(tabButtons[1]?.props.active).toBe(false)
    expect(tabButtons[1]?.props.item?.key).toBe("settings")
  })

  it("triggers onSelect and haptic feedback when tab is pressed", () => {
    const onSelect = vi.fn()
    const element = renderTabBar({
      items: mockItems,
      activeKey: "home",
      onSelect,
    })

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    const tabButtons = children.filter(
      (child) => child.props?.item !== undefined
    )

    const buttonComponent = tabButtons[0]?.type as (
      props: unknown
    ) => React.ReactNode
    expect(buttonComponent).toBeDefined()

    setupReactHooks()
    const renderedButton = buttonComponent(tabButtons[0]?.props) as TestElement
    expect(renderedButton.props.accessibilityRole).toBe("tab")
    expect(renderedButton.props.accessibilityState).toEqual({ selected: true })
    expect(renderedButton.props.accessibilityLabel).toBe("Home")

    renderedButton.props.onPress?.()
    expect(onSelect).toHaveBeenCalledWith("home")
    expect(Haptics.impactAsync).toHaveBeenCalledWith(
      Haptics.ImpactFeedbackStyle.Light
    )
  })

  it("handles onLongPress with medium haptics", () => {
    const onSelect = vi.fn()
    const onLongPress = vi.fn()
    const element = renderTabBar({
      items: mockItems,
      activeKey: "settings",
      onSelect,
      onLongPress,
    })

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    const tabButtons = children.filter(
      (child) => child.props?.item !== undefined
    )

    const buttonComponent = tabButtons[1]?.type as (
      props: unknown
    ) => React.ReactNode
    setupReactHooks()
    const renderedButton = buttonComponent(tabButtons[1]?.props) as TestElement

    renderedButton.props.onLongPress?.()
    expect(onLongPress).toHaveBeenCalledWith("settings")
    expect(Haptics.impactAsync).toHaveBeenCalledWith(
      Haptics.ImpactFeedbackStyle.Medium
    )
  })

  it("applies bottom safe area padding without shadow", () => {
    const onSelect = vi.fn()
    const element = renderTabBar({
      items: mockItems,
      activeKey: "home",
      onSelect,
      bottomInset: 34,
    })

    const styles = element.props.style as [{ marginBottom: number }, unknown]
    expect(styles[0].marginBottom).toBe(42)
    expect(element.props.className).toContain("border")
    expect(element.props.className).not.toContain("shadow")
  })

  it("returns null when items length is <= 1 (conditional render)", () => {
    const onSelect = vi.fn()
    const emptyElement = renderTabBar({
      items: [],
      activeKey: "home",
      onSelect,
    })
    expect(emptyElement).toBeNull()

    const singleElement = renderTabBar({
      items: [mockItems[0]!],
      activeKey: "home",
      onSelect,
    })
    expect(singleElement).toBeNull()
  })

  it("supports tabItems prop and only renders when tabItems.length > 1", () => {
    const onSelect = vi.fn()
    const singleElement = renderTabBar({
      tabItems: [mockItems[0]!],
      activeKey: "home",
      onSelect,
    })
    expect(singleElement).toBeNull()

    const multiElement = renderTabBar({
      tabItems: mockItems,
      activeKey: "home",
      onSelect,
    })
    expect(multiElement).not.toBeNull()
    expect(multiElement?.props.testID).toBe("tab-bar")
  })
})
