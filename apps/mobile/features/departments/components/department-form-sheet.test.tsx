import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { DepartmentSummaryResponse } from "../types"
import { DepartmentFormSheet } from "./department-form-sheet"

const mockAddMutateAsync = vi.fn()
const mockUpdateMutateAsync = vi.fn()

vi.mock("../api/department-queries", () => ({
  useAddDepartmentMutation: () => ({
    mutateAsync: mockAddMutateAsync,
    isPending: false,
  }),
  useUpdateDepartmentMutation: () => ({
    mutateAsync: mockUpdateMutateAsync,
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

let formErrors: Record<string, { message?: string }> = {}
const mockReset = vi.fn()
const mockSetError = vi.fn((field: string, error: { message?: string }) => {
  formErrors[field] = error
})
const mockClearErrors = vi.fn()

vi.mock("react-hook-form", () => ({
  useForm: () => ({
    control: {},
    handleSubmit:
      (fn: (data: Record<string, unknown>) => Promise<void>) => () =>
        fn({
          name: "Engineering",
          code: "ENG",
          description: "Core platform team",
        }),
    reset: mockReset,
    setError: mockSetError,
    clearErrors: mockClearErrors,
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
  testID?: string
  children?: React.ReactNode
  onPress?: () => void
  onChangeText?: (text: string) => void
  value?: string
  invalid?: boolean
  open?: boolean
  disabled?: boolean
  loading?: boolean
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

describe("DepartmentFormSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    formErrors = {}
    withHooks()
  })

  it("renders in create mode when department is not provided", () => {
    const handleOpenChange = vi.fn()
    const element = DepartmentFormSheet({
      open: true,
      onOpenChange: handleOpenChange,
    }) as TestElement

    expect(element.props.open).toBe(true)
    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]

    const footer = children.find(
      (c) =>
        React.isValidElement(c) &&
        (c.props as { children?: React.ReactNode })?.children !== undefined &&
        React.Children.toArray(
          (c.props as { children?: React.ReactNode }).children
        ).some(
          (btn) =>
            React.isValidElement(btn) &&
            (btn.props as TestProps).testID === "create-department-submit-btn"
        )
    )
    expect(footer).toBeDefined()
  })

  it("renders in edit mode with edit testIDs when department is provided", () => {
    const handleOpenChange = vi.fn()
    const element = DepartmentFormSheet({
      open: true,
      onOpenChange: handleOpenChange,
      department: mockDepartment,
    }) as TestElement

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]

    const footer = children.find(
      (c) =>
        React.isValidElement(c) &&
        (c.props as { children?: React.ReactNode })?.children !== undefined &&
        React.Children.toArray(
          (c.props as { children?: React.ReactNode }).children
        ).some(
          (btn) =>
            React.isValidElement(btn) &&
            (btn.props as TestProps).testID === "edit-department-submit-btn"
        )
    )
    expect(footer).toBeDefined()
  })
})
