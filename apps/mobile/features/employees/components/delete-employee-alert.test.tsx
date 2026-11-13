import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { EmployeeIdentity } from "../types"
import { DeleteEmployeeAlert } from "./delete-employee-alert"

vi.mock("../api/employee-queries", () => ({
  useDeleteEmployeeMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params?.name ? `${key}:${params.name}` : key,
  }),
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
  open?: boolean
  actions?: {
    children?: React.ReactNode
    onPress?: () => void
    buttonProps?: { disabled?: boolean }
  }[]
}

type TestElement = React.ReactElement<TestProps>

const mockEmployee: EmployeeIdentity = {
  id: "emp-1",
  name: "Jane Doe",
}

describe("DeleteEmployeeAlert", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("returns null if employee is null", () => {
    const element = DeleteEmployeeAlert({
      open: true,
      onOpenChange: vi.fn(),
      employee: null,
    })
    expect(element).toBeNull()
  })

  it("renders alert and delete action when employee is provided", () => {
    const element = DeleteEmployeeAlert({
      open: true,
      onOpenChange: vi.fn(),
      employee: mockEmployee,
    }) as TestElement

    expect(element).toBeTruthy()
    const deleteAction = element.props.actions?.[1]
    expect(deleteAction?.buttonProps?.disabled).toBe(false)
  })
})
