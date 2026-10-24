import * as React from "react"
import { describe, expect, it, vi } from "vitest"
import {
  Button,
  VARIANT_CLASSES,
  type ButtonSize,
  type ButtonVariant,
} from "./button"

type TestElement = React.ReactElement<{
  children?: React.ReactNode
  variant?: string
  color?: string
  size?: number | string
  name?: string
  testID?: string
}>

describe("Button (Native)", () => {
  it("renders with default primary variant, md size, and label", () => {
    const element = Button({ label: "Apply Leave" })

    expect(element).toBeDefined()
    expect(element.props.accessibilityRole).toBe("button")
    expect(element.props.accessibilityLabel).toBe("Apply Leave")
    expect(element.props.disabled).toBe(false)
    expect(element.props.accessibilityState.disabled).toBe(false)
    expect(element.props.accessibilityState.busy).toBe(false)
    expect(element.props.className).toContain("bg-brand-strong")

    const renderedChildren = React.Children.toArray(element.props.children)
    expect(renderedChildren.length).toBe(1)
    const typographyElement = renderedChildren[0] as TestElement
    expect(typographyElement.props.children).toBe("Apply Leave")
    expect(typographyElement.props.variant).toBe("body-14-medium")
    expect(typographyElement.props.color).toBe("surface")
  })

  it("renders all 4 variants with correct style tokens and content colors", () => {
    const variants: Record<
      ButtonVariant,
      { expectedColor: string; expectedClass: string }
    > = {
      primary: {
        expectedColor: "surface",
        expectedClass: "bg-brand-strong",
      },
      secondary: {
        expectedColor: "text",
        expectedClass: "bg-surface border border-border",
      },
      ghost: {
        expectedColor: "brand-text",
        expectedClass: "bg-transparent",
      },
      destructive: {
        expectedColor: "status-rejected",
        expectedClass: "bg-status-rejected-bg",
      },
    }

    for (const [variant, expected] of Object.entries(variants)) {
      const element = Button({
        variant: variant as ButtonVariant,
        label: variant,
      })
      expect(element.props.className).toContain(expected.expectedClass)
      expect(VARIANT_CLASSES[variant as ButtonVariant]).toContain(
        expected.expectedClass
      )
      const children = React.Children.toArray(element.props.children)
      const typography = children[0] as TestElement
      expect(typography.props.color).toBe(expected.expectedColor)
    }
  })

  it("renders all 3 sizes with correct typography variants and icon sizes", () => {
    const sizeCases: Array<
      [ButtonSize, { typographyVariant: string; iconSize: number }]
    > = [
      ["sm", { typographyVariant: "caption-12-medium", iconSize: 20 }],
      ["md", { typographyVariant: "body-14-medium", iconSize: 20 }],
      ["lg", { typographyVariant: "subhead-16", iconSize: 22 }],
    ]

    for (const [size, expected] of sizeCases) {
      const element = Button({
        size,
        label: size,
        icon: "Plus",
      })
      const children = React.Children.toArray(element.props.children)
      const iconElement = children[0] as TestElement
      const typographyElement = children[1] as TestElement

      expect(iconElement.props.size).toBe(expected.iconSize)
      expect(typographyElement.props.variant).toBe(expected.typographyVariant)
    }
  })

  it("supports icon positioning (left and right)", () => {
    const leftElement = Button({
      label: "Left Icon",
      icon: "Plus",
      iconPosition: "left",
    })
    const leftChildren = React.Children.toArray(leftElement.props.children)
    expect((leftChildren[0] as TestElement).props.name).toBe("Plus")
    expect((leftChildren[1] as TestElement).props.children).toBe("Left Icon")

    const rightElement = Button({
      label: "Right Icon",
      icon: "ChevronRight",
      iconPosition: "right",
    })
    const rightChildren = React.Children.toArray(rightElement.props.children)
    expect((rightChildren[0] as TestElement).props.children).toBe("Right Icon")
    expect((rightChildren[1] as TestElement).props.name).toBe("ChevronRight")
  })

  it("renders ActivityIndicator with loadingPosition left (default) and disables the button while keeping label", () => {
    const element = Button({
      label: "Submitting",
      icon: "Plus",
      loading: true,
    })

    expect(element.props.disabled).toBe(true)
    expect(element.props.accessibilityState.busy).toBe(true)
    expect(element.props.accessibilityState.disabled).toBe(true)

    const children = React.Children.toArray(element.props.children)
    expect(children.length).toBe(2)
    const spinner = children[0] as TestElement
    const typography = children[1] as TestElement

    expect(spinner.props.testID).toBe("button-spinner")
    expect(spinner.props.size).toBe("small")
    expect(typography.props.children).toBe("Submitting")
  })

  it("renders ActivityIndicator with loadingPosition right", () => {
    const element = Button({
      label: "Saving",
      loading: true,
      loadingPosition: "right",
    })

    const children = React.Children.toArray(element.props.children)
    expect(children.length).toBe(2)
    const typography = children[0] as TestElement
    const spinner = children[1] as TestElement

    expect(typography.props.children).toBe("Saving")
    expect(spinner.props.testID).toBe("button-spinner")
  })

  it("handles disabled state with muted color and disabled pressable", () => {
    const element = Button({
      label: "Disabled action",
      icon: "Plus",
      disabled: true,
    })

    expect(element.props.disabled).toBe(true)
    expect(element.props.accessibilityState.disabled).toBe(true)

    const children = React.Children.toArray(element.props.children)
    const iconElement = children[0] as TestElement
    const typographyElement = children[1] as TestElement

    expect(iconElement.props.color).toBe("text-muted")
    expect(typographyElement.props.color).toBe("text-muted")
  })

  it("renders custom children when provided", () => {
    const customChild = <React.Fragment>Custom Content</React.Fragment>
    const element = Button({
      children: customChild,
    })

    expect(element.props.children).toBe(customChild)
  })

  it("passes onPress, accessibilityLabel, and testID", () => {
    const onPressMock = vi.fn()
    const element = Button({
      onPress: onPressMock,
      accessibilityLabel: "Accessible Label",
      testID: "custom-button-id",
      label: "Test",
    })

    expect(element.props.onPress).toBe(onPressMock)
    expect(element.props.accessibilityLabel).toBe("Accessible Label")
    expect(element.props.testID).toBe("custom-button-id")
  })
})
