import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { RoleSummaryResponse } from "../types"
import { RoleActionSheet } from "./role-action-sheet"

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

const mockRole: RoleSummaryResponse = {
  id: "role-1",
  name: "Custom Role",
  locked: false,
  memberCount: 3,
}

describe("RoleActionSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns null if role is null", () => {
    const element = RoleActionSheet({
      open: true,
      onOpenChange: vi.fn(),
      role: null,
      onEditPress: vi.fn(),
      onDeletePress: vi.fn(),
    })
    expect(element).toBeNull()
  })

  it("renders bottom sheet when role is provided", () => {
    const handleOpenChange = vi.fn()
    const onEditPress = vi.fn()
    const onDeletePress = vi.fn()

    const element = RoleActionSheet({
      open: true,
      onOpenChange: handleOpenChange,
      role: mockRole,
      onEditPress,
      onDeletePress,
    }) as TestElement

    expect(element).toBeTruthy()
    expect(element.props.open).toBe(true)
  })
})
