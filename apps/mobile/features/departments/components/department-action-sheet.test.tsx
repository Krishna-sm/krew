import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { DepartmentSummaryResponse } from "../types"
import { DepartmentActionSheet } from "./department-action-sheet"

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
  open?: boolean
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

describe("DepartmentActionSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns null if department is null", () => {
    const element = DepartmentActionSheet({
      open: true,
      onOpenChange: vi.fn(),
      department: null,
    })
    expect(element).toBeNull()
  })

  it("renders bottom sheet with Edit and Archive actions", () => {
    const handleOpenChange = vi.fn()
    const onEditPress = vi.fn()
    const onArchivePress = vi.fn()

    const element = DepartmentActionSheet({
      open: true,
      onOpenChange: handleOpenChange,
      department: mockDepartment,
      onEditPress,
      onArchivePress,
    }) as TestElement

    expect(element).toBeDefined()
    expect(element.props.open).toBe(true)
  })
})
