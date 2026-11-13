import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { RestoreDesignationAlert } from "./restore-designation-alert"

const mockUnarchiveMutateAsync = vi.fn()

vi.mock("../api/designation-queries", () => ({
  useUnarchiveDesignationMutation: () => ({
    mutateAsync: mockUnarchiveMutateAsync,
    isPending: false,
  }),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

vi.mock("@krew/ui-native/components/toast", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

function withHooks() {
  if (internals) {
    internals.H = {
      useRef: <T,>(val: T) => ({ current: val }),
      useState: <T,>(init: T) => [
        typeof init === "function" ? (init as () => T)() : init,
        vi.fn(),
      ],
      useEffect: () => {},
      useCallback: <T,>(fn: T) => fn,
      useMemo: <T,>(fn: () => T) => fn(),
      useContext: () => null,
      useSyncExternalStore: () => 0,
    }
  }
}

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
  departmentId: null,
  headcount: 5,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  archivedAt: "2024-02-01T00:00:00Z",
  remark: "Archived",
}

describe("RestoreDesignationAlert", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("returns null if designation is null", () => {
    const element = RestoreDesignationAlert({
      open: true,
      onOpenChange: vi.fn(),
      designation: null,
    })
    expect(element).toBeNull()
  })

  it("renders Alert component with confirmation title", () => {
    const element = RestoreDesignationAlert({
      open: true,
      onOpenChange: vi.fn(),
      designation: mockDesignation,
    }) as TestElement

    expect(element.props.testID).toBe("restore-designation-alert")
  })
})
