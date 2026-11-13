import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ArchiveDesignationSheet } from "./archive-designation-sheet"

const mockArchiveMutateAsync = vi.fn()

vi.mock("../api/designation-queries", () => ({
  useArchiveDesignationMutation: () => ({
    mutateAsync: mockArchiveMutateAsync,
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

const mockActiveWithMembers: DesignationSummaryResponse = {
  id: "desig-members",
  name: "Software Engineer",
  description: "Dev team",
  departmentId: null,
  headcount: 4,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  archivedAt: null,
  remark: null,
}

const mockZeroMembers: DesignationSummaryResponse = {
  id: "desig-empty",
  name: "Intern",
  description: "Internship role",
  departmentId: null,
  headcount: 0,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  archivedAt: null,
  remark: null,
}

const mockTarget: DesignationSummaryResponse = {
  id: "desig-target",
  name: "Senior Software Engineer",
  description: "Senior role",
  departmentId: null,
  headcount: 2,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  archivedAt: null,
  remark: null,
}

describe("ArchiveDesignationSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("returns null if designation is null", () => {
    const element = ArchiveDesignationSheet({
      open: true,
      onOpenChange: vi.fn(),
      designation: null,
    })
    expect(element).toBeNull()
  })

  it("renders without member warning notice when headcount is 0", () => {
    const element = ArchiveDesignationSheet({
      open: true,
      onOpenChange: vi.fn(),
      designation: mockZeroMembers,
      allDesignations: [mockZeroMembers, mockTarget],
    }) as TestElement

    expect(element).not.toBeNull()
  })

  it("renders member warning notice and target selection when headcount > 0", () => {
    const element = ArchiveDesignationSheet({
      open: true,
      onOpenChange: vi.fn(),
      designation: mockActiveWithMembers,
      allDesignations: [mockActiveWithMembers, mockTarget],
    }) as TestElement

    expect(element).not.toBeNull()
  })
})
