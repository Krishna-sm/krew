import { describe, expect, it } from "vitest"

import { NoInternetIllustration } from "./no-internet"

type Node = { type: unknown; props: Record<string, unknown> }

describe("NoInternetIllustration", () => {
  it("renders a decorative root with testID", () => {
    const root = NoInternetIllustration({}) as unknown as Node
    expect(root.props.testID).toBe("illustration-no-internet")
  })
})
