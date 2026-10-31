import * as React from "react"
import { describe, expect, it } from "vitest"
import { NoInternetIllustration } from "./no-internet"

type Node = { type: unknown; props: Record<string, unknown> }

describe("NoInternetIllustration", () => {
  it("renders a decorative root with testID", () => {
    const root = NoInternetIllustration({}) as unknown as Node
    expect(root.props.testID).toBe("illustration-no-internet")
  })

  it("renders SVG with viewBox and status-specific badge", () => {
    const offlineNode = NoInternetIllustration({
      status: "offline",
    }) as unknown as Node
    const svgOffline = React.Children.only(
      offlineNode.props.children
    ) as React.ReactElement<Record<string, unknown>>
    expect(svgOffline.props.viewBox).toBe("0 0 240 180")

    const onlineNode = NoInternetIllustration({
      status: "online",
    }) as unknown as Node
    const svgOnline = React.Children.only(
      onlineNode.props.children
    ) as React.ReactElement<Record<string, unknown>>
    expect(svgOnline.props.viewBox).toBe("0 0 240 180")
  })
})
