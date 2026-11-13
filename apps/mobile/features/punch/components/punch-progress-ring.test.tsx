import * as React from "react"
import { describe, expect, it } from "vitest"

import { PunchProgressRing } from "./punch-progress-ring"

type TestElement = React.ReactElement<{
  testID?: string
  className?: string
  children?: React.ReactNode
  accessibilityRole?: string
  accessibilityValue?: {
    min: number
    max: number
    now: number
    text: string
  }
  style?: { width?: number; height?: number }
}>

describe("PunchProgressRing", () => {
  it("renders with given progress and label", () => {
    const element = PunchProgressRing({
      progress: 0.75,
      label: "6 Hrs",
    }) as TestElement

    expect(element.props.testID).toBe("punch-progress-ring")
    expect(element.props.accessibilityRole).toBe("progressbar")
    expect(element.props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 75,
      text: "6 Hrs",
    })
    expect(element.props.style?.width).toBe(92)
    expect(element.props.style?.height).toBe(92)
  })

  it("clamps progress between 0 and 1", () => {
    const overflowElement = PunchProgressRing({
      progress: 1.5,
      label: "10 Hrs",
    }) as TestElement
    expect(overflowElement.props.accessibilityValue?.now).toBe(100)

    const negativeElement = PunchProgressRing({
      progress: -0.5,
      label: "0 Hrs",
    }) as TestElement
    expect(negativeElement.props.accessibilityValue?.now).toBe(0)
  })

  it("supports custom size and strokeWidth", () => {
    const element = PunchProgressRing({
      progress: 0.5,
      label: "4 Hrs",
      size: 120,
      strokeWidth: 10,
    }) as TestElement

    expect(element.props.style?.width).toBe(120)
    expect(element.props.style?.height).toBe(120)
  })
})
