import * as React from "react"
import { describe, expect, it, vi } from "vitest"
import { RadioGroup } from "./radio-group"

type TestElement = React.ReactElement<{
  children?: React.ReactNode
  variant?: string
  color?: string
  accessibilityRole?: string
  accessibilityState?: { checked?: boolean; disabled?: boolean }
  disabled?: boolean
  hitSlop?: { top: number; bottom: number; left: number; right: number }
  testID?: string
  className?: string
  onPress?: () => void
}>

describe("RadioGroup (Native)", () => {
  it("renders with composable subcomponents and sets accessibilityRole=radio", () => {
    const onValueChange = vi.fn()
    const element = RadioGroup({
      value: "full-day",
      onValueChange,
      children: [
        <RadioGroup.Item key="full" value="full-day">
          <RadioGroup.Indicator />
          <RadioGroup.Label>Full Day</RadioGroup.Label>
        </RadioGroup.Item>,
        <RadioGroup.Item key="half" value="first-half">
          <RadioGroup.Indicator />
          <RadioGroup.Label>First Half</RadioGroup.Label>
        </RadioGroup.Item>,
      ],
    })

    expect(element).toBeDefined()
    expect(element.props.testID).toBe("radio-group")

    const children = React.Children.toArray(element.props.children)
    expect(children.length).toBe(2)

    const firstItem = children[0] as TestElement
    expect(firstItem.props.accessibilityRole).toBe("radio")
    expect(firstItem.props.accessibilityState?.checked).toBe(true)
    expect(firstItem.props.accessibilityState?.disabled).toBe(false)
    expect(firstItem.props.hitSlop).toEqual({
      top: 12,
      bottom: 12,
      left: 12,
      right: 12,
    })

    const secondItem = children[1] as TestElement
    expect(secondItem.props.accessibilityRole).toBe("radio")
    expect(secondItem.props.accessibilityState?.checked).toBe(false)

    // Check indicator rendering
    const selectedIndicator = RadioGroup.Indicator({ selected: true })
    expect(selectedIndicator.props.className).toContain("bg-brand-strong")
    expect(selectedIndicator.props.className).toContain("rounded-full")
    const bullet = selectedIndicator.props.children as TestElement
    expect(bullet.props.testID).toBe("radio-bullet")

    const unselectedIndicator = RadioGroup.Indicator({ selected: false })
    expect(unselectedIndicator.props.className).toContain("border-border")
    expect(unselectedIndicator.props.className).toContain("bg-surface")
    expect(unselectedIndicator.props.children).toBeNull()
  })

  it("fires onValueChange when pressing an unselected radio item", () => {
    const onValueChange = vi.fn()
    const element = RadioGroup({
      value: "full-day",
      onValueChange,
      children: [
        <RadioGroup.Item key="full" value="full-day">
          <RadioGroup.Indicator />
          <RadioGroup.Label>Full Day</RadioGroup.Label>
        </RadioGroup.Item>,
        <RadioGroup.Item key="half" value="first-half">
          <RadioGroup.Indicator />
          <RadioGroup.Label>First Half</RadioGroup.Label>
        </RadioGroup.Item>,
      ],
    })

    const children = React.Children.toArray(element.props.children)
    const secondItem = children[1] as TestElement

    secondItem.props.onPress?.()
    expect(onValueChange).toHaveBeenCalledWith("first-half")
  })

  it("handles disabled state on individual item and entire group", () => {
    const onValueChange = vi.fn()
    const element = RadioGroup({
      disabled: true,
      value: "full-day",
      onValueChange,
      children: [
        <RadioGroup.Item key="full" value="full-day">
          <RadioGroup.Indicator />
          <RadioGroup.Label>Full Day</RadioGroup.Label>
        </RadioGroup.Item>,
      ],
    })

    const children = React.Children.toArray(element.props.children)
    const item = children[0] as TestElement
    expect(item.props.disabled).toBe(true)
    expect(item.props.accessibilityState?.disabled).toBe(true)
    expect(item.props.className).toContain("opacity-50")

    item.props.onPress?.()
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it("supports horizontal and vertical layout orientations", () => {
    const vertical = RadioGroup({ orientation: "vertical" })
    expect(vertical.props.className).toContain("flex-col")

    const horizontal = RadioGroup({ orientation: "horizontal" })
    expect(horizontal.props.className).toContain("flex-row")
  })
})
