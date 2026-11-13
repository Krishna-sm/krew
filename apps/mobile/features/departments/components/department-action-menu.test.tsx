import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { DepartmentSummaryResponse } from "../types"
import { DepartmentActionMenu } from "./department-action-menu"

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

const mockDepartment: DepartmentSummaryResponse = {
  id: "dept-123",
  name: "Platform",
  code: "PLAT",
  slug: "platform",
  description: "Platform engineering team",
  lead: null,
  leadId: null,
  memberCount: 5,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  archivedAt: null,
  remark: null,
}

describe("DepartmentActionMenu", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns null if department is null", () => {
    const element = DepartmentActionMenu({
      department: null,
    })
    expect(element).toBeNull()
  })

  it("renders Menu with trigger and content", () => {
    const onEditPress = vi.fn()
    const onArchivePress = vi.fn()

    const element = DepartmentActionMenu({
      department: mockDepartment,
      onEditPress,
      onArchivePress,
    }) as TestElement

    expect(element).toBeDefined()
    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(children.length).toBeGreaterThanOrEqual(2)

    const trigger = children[0]!
    expect(trigger.props.testID).toBe("department-actions-dept-123")
  })

  it("renders with custom trigger if provided", () => {
    const customTrigger = React.createElement("div", {
      testID: "custom-trigger-node",
    })
    const element = DepartmentActionMenu({
      department: mockDepartment,
      trigger: customTrigger,
    }) as TestElement

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    const trigger = children[0]!
    expect(trigger.props.children).toBe(customTrigger)
  })
})
