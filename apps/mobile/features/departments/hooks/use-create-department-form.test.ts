import { ApiError } from "@krew/infra/api-error"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { useCreateDepartmentForm } from "./use-create-department-form"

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
      useRef: <T>(val: T) => ({ current: val }),
      useState: <T>(init: T) => [
        typeof init === "function" ? (init as () => T)() : init,
        vi.fn(),
      ],
      useEffect: () => {},
      useCallback: <T>(fn: T) => fn,
      useMemo: <T>(fn: () => T) => fn(),
      useContext: () => null,
      useSyncExternalStore: () => 0,
    }
  }
}

describe("useCreateDepartmentForm", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    formErrors = {}
    withHooks()
  })

  it("initializes with default values and returns hook controls", () => {
    const handleOpenChange = vi.fn()
    const hook = useCreateDepartmentForm({
      open: true,
      onOpenChange: handleOpenChange,
    })

    expect(hook.control).toBeDefined()
    expect(hook.errors).toEqual({})
    expect(hook.serverError).toBeNull()
    expect(hook.isBusy).toBe(false)
    expect(hook.codeInputRef).toBeDefined()
    expect(hook.descInputRef).toBeDefined()
  })

  it("handleClose resets form state when sheet closes", () => {
    const handleOpenChange = vi.fn()
    const hook = useCreateDepartmentForm({
      open: true,
      onOpenChange: handleOpenChange,
    })

    hook.handleClose(false)

    expect(mockReset).toHaveBeenCalledWith({
      name: "",
      code: "",
      description: "",
    })
    expect(handleOpenChange).toHaveBeenCalledWith(false)
  })

  it("submits form data and invokes custom onSubmit callback", async () => {
    const handleSubmit = vi.fn().mockResolvedValue(undefined)
    const handleOpenChange = vi.fn()

    const hook = useCreateDepartmentForm({
      open: true,
      onOpenChange: handleOpenChange,
      onSubmit: handleSubmit,
    })

    hook.handleFormSubmit()
    await new Promise((r) => setTimeout(r, 0))

    expect(handleSubmit).toHaveBeenCalledWith({
      name: "Engineering",
      code: "ENG",
      description: "Core platform team",
    })
    expect(handleOpenChange).toHaveBeenCalledWith(false)
  })

  it("handles 409 conflict error and maps to form field", async () => {
    const handleSubmit = vi.fn().mockRejectedValue(
      new ApiError("Code exists", {
        code: "DEPARTMENT_CODE_EXISTS",
        status: 409,
      })
    )
    const handleOpenChange = vi.fn()

    const hook = useCreateDepartmentForm({
      open: true,
      onOpenChange: handleOpenChange,
      onSubmit: handleSubmit,
    })

    hook.handleFormSubmit()

    // Wait for async handler
    await new Promise((r) => setTimeout(r, 0))

    expect(mockSetError).toHaveBeenCalledWith("code", {
      type: "server",
      message: "department.errors.codeExists",
    })
    expect(handleOpenChange).not.toHaveBeenCalled()
  })

  it("shows top toast on server 500 error", async () => {
    const handleSubmit = vi.fn().mockRejectedValue(
      new ApiError("Server error", {
        status: 500,
      })
    )
    const handleOpenChange = vi.fn()

    const hook = useCreateDepartmentForm({
      open: true,
      onOpenChange: handleOpenChange,
      onSubmit: handleSubmit,
    })

    hook.handleFormSubmit()

    await new Promise((r) => setTimeout(r, 0))

    expect(toast.error).toHaveBeenCalledWith(
      "department.errors.resourceExists",
      {
        position: "top",
      }
    )
  })
})
