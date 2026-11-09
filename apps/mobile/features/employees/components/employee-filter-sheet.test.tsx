import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { EmployeeFilterSheet } from "./employee-filter-sheet"

vi.mock("@/features/departments", () => ({
  useDepartmentsQuery: () => ({
    data: [{ id: "dept-1", name: "Engineering", archivedAt: null }],
    isLoading: false,
  }),
}))

vi.mock("@/features/designations", () => ({
  useDesignationsQuery: () => ({
    data: [{ id: "desig-1", name: "Developer", archivedAt: null }],
    isLoading: false,
  }),
}))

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

describe("EmployeeFilterSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("renders filter sheet when open is true", () => {
    const onOpenChange = vi.fn()
    const onApply = vi.fn()

    const element = EmployeeFilterSheet({
      open: true,
      onOpenChange,
      onApply,
    }) as TestElement

    expect(element).toBeDefined()
  })
})
