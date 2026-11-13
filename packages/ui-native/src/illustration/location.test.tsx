import { describe, expect, it } from "vitest"

import { LocationIllustration } from "./location"

type Node = { type: unknown; props: Record<string, unknown> }

describe("LocationIllustration", () => {
  it("renders a decorative root hidden from screen readers", () => {
    const root = LocationIllustration({}) as unknown as Node
    expect(root.props.testID).toBe("illustration-location")
    expect(root.props.accessibilityElementsHidden).toBe(true)
    expect(root.props.importantForAccessibility).toBe("no-hide-descendants")
  })
})
