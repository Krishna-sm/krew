import { ApiError } from "@krew/infra/api-error"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { CreateDepartmentSheet } from "./create-department-sheet"

const mockMutateAsync = vi.fn()
vi.mock("../api/department-queries", () => ({
  useAddDepartmentMutation: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
  }),
  useUpdateDepartmentMutation: () => ({
    mutateAsync: vi.fn(),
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

describe("CreateDepartmentSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    formErrors = {}
    withHooks()
  })

  it("renders BottomSheet with title, inputs, cancel and submit buttons", () => {
    const handleOpenChange = vi.fn()
    const element = CreateDepartmentSheet({
      open: true,
      onOpenChange: handleOpenChange,
    }) as TestElement

    expect(element.props.open).toBe(true)
    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]

    const header = children.find(
      (c) =>
        React.isValidElement(c) &&
        (typeof c.type === "function" || typeof c.type === "object") &&
        React.Children.toArray(
          (c.props as { children?: React.ReactNode })?.children
        ).length > 0
    )
    expect(header).toBeDefined()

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

  it("calls onSubmit with valid form submission", async () => {
    const handleSubmit = vi.fn().mockResolvedValue(undefined)
    const handleOpenChange = vi.fn()

    const element = CreateDepartmentSheet({
      open: true,
      onOpenChange: handleOpenChange,
      onSubmit: handleSubmit,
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
            (btn.props as TestProps).testID === "create-department-submit-btn"
        )
    ) as TestElement

    const footerButtons = React.Children.toArray(
      footer.props.children
    ) as TestElement[]
    const submitBtn = footerButtons.find(
      (b) => b.props.testID === "create-department-submit-btn"
    )
    expect(submitBtn).toBeDefined()

    await submitBtn?.props.onPress?.()

    expect(handleSubmit).toHaveBeenCalledWith({
      name: "Engineering",
      code: "ENG",
      description: "Core platform team",
    })
    expect(handleOpenChange).toHaveBeenCalledWith(false)
  })

  it("handles duplicate department code error (409)", async () => {
    const handleSubmit = vi.fn().mockRejectedValue(
      new ApiError("Code exists", {
        code: "DEPARTMENT_CODE_EXISTS",
        status: 409,
      })
    )
    const handleOpenChange = vi.fn()

    const element = CreateDepartmentSheet({
      open: true,
      onOpenChange: handleOpenChange,
      onSubmit: handleSubmit,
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
            (btn.props as TestProps).testID === "create-department-submit-btn"
        )
    ) as TestElement

    const footerButtons = React.Children.toArray(
      footer.props.children
    ) as TestElement[]
    const submitBtn = footerButtons.find(
      (b) => b.props.testID === "create-department-submit-btn"
    )

    await submitBtn?.props.onPress?.()
    expect(handleSubmit).toHaveBeenCalled()
    expect(mockSetError).toHaveBeenCalledWith("code", {
      type: "server",
      message: "department.errors.codeExists",
    })
    // Does not close sheet on error
    expect(handleOpenChange).not.toHaveBeenCalled()
  })

  it("shows top toast on unhandled server error", async () => {
    const handleSubmit = vi.fn().mockRejectedValue(
      new ApiError("Internal server error", {
        status: 500,
      })
    )
    const handleOpenChange = vi.fn()

    const element = CreateDepartmentSheet({
      open: true,
      onOpenChange: handleOpenChange,
      onSubmit: handleSubmit,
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
            (btn.props as TestProps).testID === "create-department-submit-btn"
        )
    ) as TestElement

    const footerButtons = React.Children.toArray(
      footer.props.children
    ) as TestElement[]
    const submitBtn = footerButtons.find(
      (b) => b.props.testID === "create-department-submit-btn"
    )

    await submitBtn?.props.onPress?.()
    expect(handleSubmit).toHaveBeenCalled()
    expect(toast.error).toHaveBeenCalledWith(
      "department.errors.resourceExists",
      {
        position: "top",
      }
    )
  })
})
