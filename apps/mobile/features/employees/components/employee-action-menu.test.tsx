import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { EmployeeSummaryResponse } from "../types"
import { EmployeeActionMenu } from "./employee-action-menu"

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

const mockEmployee: EmployeeSummaryResponse = {
  id: "emp-123",
  name: "John Doe",
  email: "john@example.com",
  phoneNumber: "+919876543210",
  image: null,
  departmentId: "dept-1",
  department: "Engineering",
  designation: "Software Engineer",
  role: "employee",
  managerId: "emp-root",
  directReportCount: 0,
  isActiveManager: false,
  isRootAccount: false,
  status: "active",
  createdAt: "2024-01-01T00:00:00Z",
  archivedAt: null,
}

describe("EmployeeActionMenu", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns null if employee is null", () => {
    const element = EmployeeActionMenu({
      employee: null,
    })
    expect(element).toBeNull()
  })

  it("renders Menu with trigger and content", () => {
    const onEditPress = vi.fn()
    const onArchivePress = vi.fn()

    const element = EmployeeActionMenu({
      employee: mockEmployee,
      onEditPress,
      onArchivePress,
    }) as TestElement

    expect(element).toBeDefined()
    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(children.length).toBeGreaterThanOrEqual(2)

    const trigger = children[0]!
    expect(trigger.props.testID).toBe("employee-actions-emp-123")
  })

  it("renders with custom trigger if provided", () => {
    const customTrigger = React.createElement("div", {
      testID: "custom-trigger-node",
    })
    const element = EmployeeActionMenu({
      employee: mockEmployee,
      trigger: customTrigger,
    }) as TestElement

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    const trigger = children[0]!
    expect(trigger.props.children).toBe(customTrigger)
  })
})
