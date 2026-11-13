import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { ChangedCell } from "../types"
import { ReviewChangesSheet } from "./review-changes-sheet"

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

interface TestProps {
  testID?: string
  children?: React.ReactNode
  open?: boolean
}

type TestElement = React.ReactElement<TestProps>

const mockChangedCells: ChangedCell[] = [
  {
    roleId: "role-1",
    roleName: "HR Specialist",
    resource: "departments",
    action: "create",
    fromScopes: [],
    toScopes: ["all"],
  },
]

describe("ReviewChangesSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders bottom sheet with changed cells", () => {
    const handleOpenChange = vi.fn()
    const handleConfirmApply = vi.fn()

    const element = ReviewChangesSheet({
      open: true,
      onOpenChange: handleOpenChange,
      changedCells: mockChangedCells,
      onConfirmApply: handleConfirmApply,
    }) as TestElement

    expect(element).toBeTruthy()
    expect(element.props.open).toBe(true)
  })
})
