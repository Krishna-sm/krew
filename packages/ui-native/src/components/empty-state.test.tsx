import { EmptyStateMedia } from "@krew/ui-shared/empty-state"
import * as React from "react"
import { describe, expect, it } from "vitest"

import { EmptyState, type EmptyStateProps } from "./empty-state"

type Node = React.ReactElement<{
  children?: React.ReactNode
  testID?: string
  className?: string
  onPress?: () => void
}>

function render(props: EmptyStateProps): Node {
  return EmptyState(props) as Node
}

function find(node: React.ReactNode, testID: string): Node | undefined {
  if (!React.isValidElement(node)) return undefined
  const element = node as Node
  if (element.props.testID === testID) return element
  for (const child of React.Children.toArray(element.props.children)) {
    const found = find(child, testID)
    if (found) return found
  }
  return undefined
}

describe("EmptyState (Native)", () => {
  it("renders with card variant by default", () => {
    const tree = render({
      title: "No data",
      description: "No items match your query.",
      testID: "empty-state-card",
    })
    expect(tree.props.testID).toBe("empty-state-card")
    expect(tree.props.className).toContain("border-border")
  })

  it("renders with transparent variant", () => {
    const tree = render({
      variant: "transparent",
      title: "Department not found",
      testID: "empty-state-transparent",
    })
    expect(tree.props.testID).toBe("empty-state-transparent")
    expect(tree.props.className).toContain("bg-transparent")
  })

  it("renders media with EmptyStateMedia enum", () => {
    const tree = render({
      media: EmptyStateMedia.NotFound,
      title: "Not found",
      testID: "empty-state-media",
    })
    expect(tree.props.testID).toBe("empty-state-media")
  })

  it("renders action button when action is provided", () => {
    const tree = render({
      title: "Error",
      action: {
        children: "Retry",
        testID: "empty-state-retry-btn",
      },
    })
    const button = find(tree, "empty-state-retry-btn")
    expect(button).toBeDefined()
  })

  it("renders custom action node when provided", () => {
    const custom = React.createElement("View", { testID: "custom-action-node" })
    const tree = render({
      title: "Custom",
      action: custom,
    })
    const found = find(tree, "custom-action-node")
    expect(found).toBeDefined()
  })
})
