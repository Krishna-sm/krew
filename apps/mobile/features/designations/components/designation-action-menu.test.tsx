import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { DesignationActionMenu } from "./designation-action-menu"

vi.mock("@/lib/access-control", () => ({
  HasPermission: ({ children }: { children: React.ReactNode }) => children,
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

interface TestProps {
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  accessibilityLabel?: string
}

type TestElement = React.ReactElement<TestProps>

const mockDesignation: DesignationSummaryResponse = {
  id: "desig-123",
  name: "Senior Software Engineer",
  description: "Core architecture",
  departmentId: null,
  headcount: 5,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  archivedAt: null,
  remark: null,
}

describe("DesignationActionMenu", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns null if designation is null", () => {
    const element = DesignationActionMenu({
      designation: null,
    })
    expect(element).toBeNull()
  })

  it("renders Menu with trigger and content", () => {
    const onEditPress = vi.fn()
    const onArchivePress = vi.fn()

    const element = DesignationActionMenu({
      designation: mockDesignation,
      onEditPress,
      onArchivePress,
    }) as TestElement

    expect(element).toBeDefined()
    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(children.length).toBeGreaterThanOrEqual(2)

    const trigger = children[0]!
    expect(trigger.props.testID).toBe("designation-actions-desig-123")
  })

  it("renders with custom trigger if provided", () => {
    const customTrigger = React.createElement("div", {
      testID: "custom-trigger-node",
    })
    const element = DesignationActionMenu({
      designation: mockDesignation,
      trigger: customTrigger,
    }) as TestElement

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    const trigger = children[0]!
    expect(trigger.props.children).toBe(customTrigger)
  })

  it("triggers onEditPress and onArchivePress callbacks", () => {
    const onEditPress = vi.fn()
    const onArchivePress = vi.fn()

    const element = DesignationActionMenu({
      designation: mockDesignation,
      onEditPress,
      onArchivePress,
    }) as TestElement

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    const content = children[1]!
    const permissionWrappers = React.Children.toArray(
      content.props.children
    ) as TestElement[]

    const items = permissionWrappers
      .map((wrapper) => wrapper.props.children as TestElement)
      .filter(Boolean)

    const editItem = items.find(
      (item) => item.props.testID === "designation-action-edit"
    )
    const archiveItem = items.find(
      (item) => item.props.testID === "designation-action-archive"
    )

    expect(editItem).toBeDefined()
    expect(archiveItem).toBeDefined()

    editItem?.props.onPress?.()
    expect(onEditPress).toHaveBeenCalledWith(mockDesignation)

    archiveItem?.props.onPress?.()
    expect(onArchivePress).toHaveBeenCalledWith(mockDesignation)
  })
})
