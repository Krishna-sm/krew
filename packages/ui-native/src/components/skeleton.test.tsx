import type { SkeletonVariant } from "@krew/ui-shared/skeleton"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { Skeleton } from "./skeleton"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

if (internals) {
  internals.H = {
    useRef: <T,>(val: T) => ({ current: val }),
    useState: <T,>(val: T) => [val, vi.fn()],
    useEffect: vi.fn(),
  }
}

describe("Skeleton (Native)", () => {
  it("renders with default text variant and accessibility properties", () => {
    const element = Skeleton({})

    expect(element).toBeDefined()
    expect(element.props.testID).toBe("skeleton")
    expect(element.props.accessibilityRole).toBe("progressbar")
    expect(element.props.accessibilityState.busy).toBe(true)
    expect(element.props.className).toContain("overflow-hidden")
    expect(element.props.className).toContain("rounded h-4 w-full")
  })

  it("renders shine effect overlay with SVG gradient", () => {
    const element = Skeleton({})
    const shineChild = element.props.children

    expect(shineChild).toBeDefined()
    expect(shineChild.props.testID).toBe("skeleton-shine")
    expect(shineChild.props.pointerEvents).toBe("none")
  })

  it("renders all 3 variants with correct variant classes", () => {
    const cases: Array<[SkeletonVariant, string]> = [
      ["text", "h-4 w-full"],
      ["circular", "rounded-full"],
      ["rectangular", "rounded-card"],
    ]

    for (const [variant, expectedClass] of cases) {
      const element = Skeleton({ variant })
      expect(element.props.className).toContain(expectedClass)
    }
  })

  it("supports custom width, height, and style overrides", () => {
    const element = Skeleton({
      variant: "rectangular",
      width: 200,
      height: 80,
      style: { margin: 8 },
    })

    const styleArray = element.props.style
    expect(styleArray[0].width).toBe(200)
    expect(styleArray[0].height).toBe(80)
    expect(styleArray[1]).toEqual({ margin: 8 })
  })

  it("supports custom radius classes", () => {
    const element = Skeleton({
      variant: "rectangular",
      radius: "button",
    })

    expect(element.props.className).toContain("rounded-button")
  })

  it("passes custom testID and className", () => {
    const element = Skeleton({
      testID: "custom-skeleton-id",
      className: "custom-skeleton-class",
    })

    expect(element.props.testID).toBe("custom-skeleton-id")
    expect(element.props.className).toContain("custom-skeleton-class")
  })
})
