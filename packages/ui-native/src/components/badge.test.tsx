import type { BadgeVariant } from "@krew/ui-shared/badge"
import * as React from "react"
import { describe, expect, it } from "vitest"
import {
  Badge,
  BADGE_CONTENT_COLORS,
  BADGE_DOT_CLASSES,
  BADGE_VARIANT_CLASSES,
} from "./badge"

type TestElement = React.ReactElement<{
  children?: React.ReactNode
  variant?: string
  color?: string
  size?: number | string
  name?: string
  testID?: string
  className?: string
}>

describe("Badge (Native)", () => {
  it("renders with default neutral variant and children", () => {
    const element = Badge({
      children: [
        <Badge.Dot key="dot" />,
        <Badge.Label key="label">Neutral Tag</Badge.Label>,
      ],
    })

    expect(element).toBeDefined()
    expect(element.props.className).toContain("bg-status-holiday-bg")
    const children = React.Children.toArray(element.props.children)
    expect(children.length).toBe(2)
    const dot = children[0] as TestElement
    const label = children[1] as TestElement
    expect(dot.props.testID).toBe("badge-dot")
    expect(dot.props.className).toContain("bg-status-holiday")
    expect(label.props.testID).toBe("badge-label")
    expect(label.props.color).toBe("status-holiday")
  })

  it("renders with convenience props (dot, icon, label)", () => {
    const element = Badge({
      variant: "success",
      dot: true,
      label: "Approved",
    })

    expect(element.props.accessibilityRole).toBe("text")
    expect(element.props.className).toContain("bg-status-approved-bg")

    const children = React.Children.toArray(element.props.children)
    expect(children.length).toBe(2)

    const dotElement = children[0] as TestElement
    expect(dotElement.props.testID).toBe("badge-dot")
    expect(dotElement.props.className).toContain("bg-status-approved")

    const labelElement = children[1] as TestElement
    expect(labelElement.props.testID).toBe("badge-label")
    expect(labelElement.props.children).toBe("Approved")
    expect(labelElement.props.color).toBe("status-approved")
  })

  it("renders with icon prop", () => {
    const element = Badge({
      variant: "info",
      icon: "CalendarCheck",
      label: "Upcoming",
    })

    const children = React.Children.toArray(element.props.children)
    const iconElement = children[0] as TestElement
    expect(iconElement.props.testID).toBe("badge-icon")
    expect(iconElement.props.name).toBe("CalendarCheck")
    expect(iconElement.props.color).toBe("status-upcoming")
  })

  it("renders all 5 semantic variants with correct style tokens and colors", () => {
    const variants: BadgeVariant[] = [
      "success",
      "warning",
      "danger",
      "info",
      "neutral",
    ]

    for (const variant of variants) {
      const element = Badge({
        variant,
        dot: true,
        label: variant,
      })

      expect(element.props.className).toContain(BADGE_VARIANT_CLASSES[variant])
      const children = React.Children.toArray(element.props.children)
      const dot = children[0] as TestElement
      const label = children[1] as TestElement

      expect(dot.props.className).toContain(BADGE_DOT_CLASSES[variant])
      expect(label.props.color).toBe(BADGE_CONTENT_COLORS[variant])
    }
  })

  it("throws descriptive error when subcomponents are used outside <Badge>", () => {
    expect(() => Badge.Label({ children: "Orphan" })).toThrow(
      "[Badge] Subcomponents must be used within a <Badge>."
    )
    expect(() => Badge.Dot({})).toThrow(
      "[Badge] Subcomponents must be used within a <Badge>."
    )
    expect(() => Badge.Icon({ name: "Plus" })).toThrow(
      "[Badge] Subcomponents must be used within a <Badge>."
    )
  })

  it("passes testID, style, and custom className", () => {
    const element = Badge({
      testID: "custom-badge",
      className: "custom-class",
      style: { opacity: 0.9 },
      label: "Custom",
    })

    expect(element.props.testID).toBe("custom-badge")
    expect(element.props.className).toContain("custom-class")
    expect(element.props.style).toEqual({ opacity: 0.9 })
  })
})
