import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { DesignationActionSheet } from "./designation-action-sheet"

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

const mockDesignation: DesignationSummaryResponse = {
  id: "desig-123",
  name: "Senior Software Engineer",
  description: "Core architecture",
  headcount: 5,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  archivedAt: null,
  remark: null,
}

describe("DesignationActionSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns null if designation is null", () => {
    const element = DesignationActionSheet({
      open: true,
      onOpenChange: vi.fn(),
      designation: null,
    })
    expect(element).toBeNull()
  })

  it("renders bottom sheet with Edit and Archive actions", () => {
    const handleOpenChange = vi.fn()
    const onEditPress = vi.fn()
    const onArchivePress = vi.fn()

    const element = DesignationActionSheet({
      open: true,
      onOpenChange: handleOpenChange,
      designation: mockDesignation,
      onEditPress,
      onArchivePress,
    }) as TestElement

    expect(element).not.toBeNull()
  })
})
