import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Chip } from "./chip"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

function withHooks() {
  if (internals) {
    internals.H = {
      useMemo: <T,>(fn: () => T) => fn(),
      useState: <T,>(initial: T) => [initial, () => {}],
      useContext: () => null,
      useCallback: <T,>(fn: T) => fn,
      useRef: <T,>(val: T) => ({ current: val }),
    }
  }
}

type TestElement = React.ReactElement<{
  children?: React.ReactNode
  variant?: string
  color?: string
  size?: number | string
  name?: string
  testID?: string
  className?: string
  disabled?: boolean
  accessibilityRole?: string
  accessibilityLabel?: string
  accessibilityState?: {
    disabled?: boolean
    selected?: boolean
  }
  onPress?: unknown
}>

describe("Chip (Native)", () => {
  beforeEach(() => {
    withHooks()
  })

  it("renders unselected filter chip by default", () => {
    const onPress = vi.fn()
    const element = Chip({
      label: "Engineering",
      selected: false,
      onPress,
      testID: "test-chip",
    }) as TestElement

    expect(element.props.testID).toBe("test-chip")
    expect(element.props.accessibilityRole).toBe("togglebutton")
    expect(element.props.accessibilityState?.selected).toBe(false)
    expect(element.props.className).toContain("bg-surface")
    expect(element.props.className).toContain("rounded-chip")
  })

  it("renders selected filter chip with active styling", () => {
    const element = Chip({
      label: "Engineering",
      selected: true,
      onPress: vi.fn(),
    }) as TestElement

    expect(element.props.accessibilityRole).toBe("togglebutton")
    expect(element.props.accessibilityState?.selected).toBe(true)
    expect(element.props.className).toContain("bg-brand")
    expect(element.props.className).toContain("border-brand")
  })

  it("renders removable chip with onRemove callback", () => {
    const onRemove = vi.fn()
    const element = Chip({
      label: "Department: Tech",
      variant: "input",
      onRemove,
      testID: "applied-chip",
    }) as TestElement

    expect(element.props.testID).toBe("applied-chip")
    expect(element.props.className).toContain("bg-surface")
  })

  it("renders ghost variant with leading icon", () => {
    const onPress = vi.fn()
    const element = Chip({
      variant: "ghost",
      icon: "Plus",
      label: "25 More",
      onPress,
      testID: "ghost-chip",
    }) as TestElement

    expect(element.props.testID).toBe("ghost-chip")
    expect(element.props.className).toContain("bg-transparent")
  })

  it("renders sm size classes", () => {
    const element = Chip({
      label: "Compact",
      size: "sm",
    }) as TestElement

    expect(element.props.className).toContain("h-7")
    expect(element.props.className).toContain("min-h-[28px]")
  })

  it("renders disabled state with reduced opacity", () => {
    const element = Chip({
      label: "Disabled",
      disabled: true,
      onPress: vi.fn(),
    }) as TestElement

    expect(element.props.disabled).toBe(true)
    expect(element.props.className).toContain("opacity-50")
    expect(element.props.accessibilityState?.disabled).toBe(true)
  })

  it("renders composite children using subcomponents", () => {
    const element = Chip({
      children: [
        React.createElement(Chip.Icon, {
          key: "icon",
          name: "Filter",
          testID: "custom-icon",
        }),
        React.createElement(
          Chip.Label,
          { key: "label", testID: "custom-label" },
          "Custom Filter"
        ),
        React.createElement(Chip.CloseButton, {
          key: "close",
          onPress: vi.fn(),
          testID: "custom-close",
        }),
      ],
    }) as TestElement

    expect(element).toBeDefined()
    expect(element.props.className).toContain("rounded-chip")
  })
})
