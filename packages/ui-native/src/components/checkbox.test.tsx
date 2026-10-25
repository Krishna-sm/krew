import * as React from "react"
import { describe, expect, it, vi } from "vitest"
import { Checkbox } from "./checkbox"

type TestElement = React.ReactElement<{
  children?: React.ReactNode
  variant?: string
  color?: string
  name?: string
  accessibilityRole?: string
  accessibilityState?: { checked?: boolean | "mixed"; disabled?: boolean }
  disabled?: boolean
  hitSlop?: { top: number; bottom: number; left: number; right: number }
  testID?: string
  className?: string
  onPress?: () => void
}>

describe("Checkbox (Native)", () => {
  it("renders with composable subcomponents and sets accessibilityRole=checkbox", () => {
    const onCheckedChange = vi.fn()
    const element = Checkbox({
      checked: true,
      onCheckedChange,
      children: [
        <Checkbox.Indicator key="ind" />,
        <Checkbox.Label key="lbl">Remember my shift settings</Checkbox.Label>,
      ],
    })

    expect(element).toBeDefined()
    expect(element.props.accessibilityRole).toBe("checkbox")
    expect(element.props.accessibilityState?.checked).toBe(true)
    expect(element.props.accessibilityState?.disabled).toBe(false)
    expect(element.props.hitSlop).toEqual({
      top: 12,
      bottom: 12,
      left: 12,
      right: 12,
    })

    const children = React.Children.toArray(element.props.children)
    expect(children.length).toBe(2)

    const indicator = children[0] as TestElement
    expect(indicator.props.testID).toBe("checkbox-indicator")
    expect(indicator.props.className).toContain("bg-brand-strong")
    expect(indicator.props.className).toContain("rounded-[4px]")

    // Check inner icon
    const indicatorElement = Checkbox.Indicator({ checked: true })
    const iconElement = indicatorElement.props.children as TestElement
    expect(iconElement.props.name).toBe("Check")

    const label = children[1] as TestElement
    expect(label.props.testID).toBe("checkbox-label")
  })

  it("handles indeterminate state with mixed checked state and Minus icon", () => {
    const element = Checkbox({
      indeterminate: true,
      children: [
        <Checkbox.Indicator key="ind" />,
        <Checkbox.Label key="lbl">Select all</Checkbox.Label>,
      ],
    })

    expect(element.props.accessibilityState?.checked).toBe("mixed")

    const indicatorElement = Checkbox.Indicator({ indeterminate: true })
    const iconElement = indicatorElement.props.children as TestElement
    expect(iconElement.props.name).toBe("Minus")
  })

  it("renders unchecked state with border-border and bg-surface tokens", () => {
    const element = Checkbox({
      checked: false,
      children: [<Checkbox.Indicator key="ind" />],
    })

    expect(element.props.accessibilityState?.checked).toBe(false)

    const indicatorElement = Checkbox.Indicator({ checked: false })
    expect(indicatorElement.props.className).toContain("border-border")
    expect(indicatorElement.props.className).toContain("bg-surface")
    expect(indicatorElement.props.children).toBeNull()
  })

  it("handles disabled state with opacity and prevents interaction", () => {
    const onCheckedChange = vi.fn()
    const element = Checkbox({
      disabled: true,
      checked: false,
      onCheckedChange,
      children: [
        <Checkbox.Indicator key="ind" />,
        <Checkbox.Label key="lbl">Disabled setting</Checkbox.Label>,
      ],
    })

    expect(element.props.disabled).toBe(true)
    expect(element.props.accessibilityState?.disabled).toBe(true)
    expect(element.props.className).toContain("opacity-50")

    // Attempt press
    element.props.onPress?.()
    expect(onCheckedChange).not.toHaveBeenCalled()

    const indicatorElement = Checkbox.Indicator({ disabled: true })
    expect(indicatorElement.props.className).toContain("bg-border")
  })

  it("toggles state and calls onCheckedChange on press", () => {
    const onCheckedChange = vi.fn()
    const element = Checkbox({
      defaultChecked: false,
      onCheckedChange,
      children: [<Checkbox.Indicator key="ind" />],
    })

    element.props.onPress?.()
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it("renders standalone Checkbox with default Indicator", () => {
    const element = Checkbox({ checked: true })
    expect(element.props.accessibilityRole).toBe("checkbox")
    const children = React.Children.toArray(element.props.children)
    expect(children.length).toBe(1)
    const indicator = children[0] as TestElement
    expect(indicator.props.testID).toBe("checkbox-indicator")
  })
})
