import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { DepartmentSummaryResponse } from "../types"
import { DepartmentCard } from "./department-card"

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

const mockActiveDept: DepartmentSummaryResponse = {
  id: "dept-1",
  name: "Engineering",
  code: "ENG",
  slug: "engineering",
  description: "Software engineering team",
  leadId: "user-1",
  lead: { id: "user-1", name: "Alice", email: "alice@krew.dev", image: null },
  memberCount: 12,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const mockArchivedDept: DepartmentSummaryResponse = {
  id: "dept-2",
  name: "Old Team",
  code: "OLD",
  slug: "old-team",
  description: "Archived team",
  leadId: null,
  lead: null,
  memberCount: 0,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: "2026-02-01T00:00:00.000Z",
  remark: "Closed",
}

function findByTestId(element: unknown, testID: string): TestElement | null {
  if (!React.isValidElement(element)) return null
  const el = element as TestElement
  if (el.props?.testID === testID) return el
  const children = React.Children.toArray(el.props?.children)
  for (const child of children) {
    const found = findByTestId(child, testID)
    if (found) return found
  }
  return null
}

describe("DepartmentCard", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders active department card with action menu", () => {
    const onPress = vi.fn()
    const element = DepartmentCard({
      department: mockActiveDept,
      onPress,
    }) as TestElement

    expect(element.props.testID).toBe("department-item-dept-1")
    expect(element.props.accessibilityLabel).toBe("Engineering")

    const actionMenu = findByTestId(element, "department-actions-dept-1")
    expect(actionMenu).not.toBeNull()

    const cardButton = findByTestId(element, "department-card-button-dept-1")
    expect(cardButton).not.toBeNull()
    cardButton?.props?.onPress?.()
    expect(onPress).toHaveBeenCalledWith(mockActiveDept)
  })

  it("renders restore button when department is archived", () => {
    const onRestorePress = vi.fn()
    const element = DepartmentCard({
      department: mockArchivedDept,
      onRestorePress,
    }) as TestElement

    expect(element.props.testID).toBe("department-item-dept-2")

    const restoreBtn = findByTestId(element, "department-restore-dept-2")
    expect(restoreBtn).not.toBeNull()
    restoreBtn?.props?.onPress?.()
    expect(onRestorePress).toHaveBeenCalledWith(mockArchivedDept)

    const actionMenu = findByTestId(element, "department-actions-dept-2")
    expect(actionMenu).toBeNull()
  })
})
