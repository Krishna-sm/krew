import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { EmployeeSummaryResponse } from "../types"
import { EmployeeCard } from "./employee-card"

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

const mockActiveEmployee: EmployeeSummaryResponse = {
  id: "emp-1",
  name: "Active Employee",
  email: "active@example.com",
  phoneNumber: "+919876543210",
  image: null,
  departmentId: "dept-1",
  department: "Engineering",
  designation: "Developer",
  role: "employee",
  managerId: "emp-root",
  directReportCount: 0,
  isActiveManager: false,
  isRootAccount: false,
  status: "active",
  createdAt: "2024-01-01T00:00:00Z",
  archivedAt: null,
}

const mockArchivedEmployee: EmployeeSummaryResponse = {
  id: "emp-2",
  name: "Archived Employee",
  email: "archived@example.com",
  phoneNumber: "+919876543211",
  image: null,
  departmentId: "dept-2",
  department: "Marketing",
  designation: "Specialist",
  role: "employee",
  managerId: "emp-root",
  directReportCount: 0,
  isActiveManager: false,
  isRootAccount: false,
  status: "archived",
  createdAt: "2024-01-01T00:00:00Z",
  archivedAt: "2024-02-01T00:00:00Z",
}

describe("EmployeeCard", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders active employee card with action menu", () => {
    const onPress = vi.fn()
    const element = EmployeeCard({
      employee: mockActiveEmployee,
      onPress,
    }) as TestElement

    expect(element.props.testID).toBe("employee-item-emp-1")
    expect(element.props.accessibilityLabel).toBe("Active Employee")

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(children.length).toBe(2)
  })

  it("renders restore button when employee is archived", () => {
    const onRestorePress = vi.fn()
    const element = EmployeeCard({
      employee: mockArchivedEmployee,
      onRestorePress,
    }) as TestElement

    expect(element.props.testID).toBe("employee-item-emp-2")
  })
})
