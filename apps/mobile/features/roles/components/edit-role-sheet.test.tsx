import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { RoleSummaryResponse } from "../types"
import { EditRoleSheet } from "./edit-role-sheet"

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

let formErrors: Record<string, { message?: string }> = {}
const mockReset = vi.fn()

vi.mock("react-hook-form", () => ({
  useForm: () => ({
    control: {},
    handleSubmit:
      (fn: (data: Record<string, unknown>) => Promise<void>) => () =>
        fn({ name: "Senior HR Specialist" }),
    reset: mockReset,
    formState: { errors: formErrors },
  }),
  Controller: ({
    render,
    name,
  }: {
    render: (props: {
      field: {
        onChange: (text: string) => void
        onBlur: () => void
        value: string
        ref: { current: null }
        name: string
      }
      fieldState: { invalid: boolean }
      formState: { errors: Record<string, unknown> }
    }) => React.ReactNode
    name: string
  }) =>
    render({
      field: {
        onChange: vi.fn(),
        onBlur: vi.fn(),
        value: "",
        ref: { current: null },
        name,
      },
      fieldState: { invalid: Boolean(formErrors[name]) },
      formState: { errors: formErrors },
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
  open?: boolean
  children?: React.ReactNode
}

type TestElement = React.ReactElement<TestProps>

const mockRole: RoleSummaryResponse = {
  id: "role-1",
  name: "Custom Role",
  locked: false,
  memberCount: 2,
}

describe("EditRoleSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
    formErrors = {}
  })

  it("returns null if role is null", () => {
    const element = EditRoleSheet({
      open: true,
      onOpenChange: vi.fn(),
      role: null,
      onSubmit: vi.fn(),
    })
    expect(element).toBeNull()
  })

  it("renders bottom sheet when role is provided", () => {
    const element = EditRoleSheet({
      open: true,
      onOpenChange: vi.fn(),
      role: mockRole,
      onSubmit: vi.fn(),
    }) as TestElement

    expect(element.props.open).toBe(true)
  })
})
