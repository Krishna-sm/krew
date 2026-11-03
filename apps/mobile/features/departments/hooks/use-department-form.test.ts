import { ApiError } from "@krew/infra/api-error"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { DepartmentSummaryResponse } from "../types"
import { useDepartmentForm } from "./use-department-form"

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
      useEffect: (fn: () => void) => fn(),
      useCallback: <T>(fn: T) => fn,
      useMemo: <T>(fn: () => T) => fn(),
      useContext: () => null,
      useSyncExternalStore: () => 0,
    }
  }
}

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

describe("useDepartmentForm", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    formErrors = {}
    withHooks()
  })

  it("initializes in create mode when department is not provided", () => {
    const handleOpenChange = vi.fn()
    const hook = useDepartmentForm({
      open: true,
      onOpenChange: handleOpenChange,
    })

    expect(hook.isEdit).toBe(false)
    expect(hook.title).toBe("department.create.title")
    expect(hook.submitLabel).toBe("department.create.submit")
    expect(hook.control).toBeDefined()
  })

  it("initializes in edit mode with department values prefilled", () => {
    const handleOpenChange = vi.fn()
    const hook = useDepartmentForm({
      open: true,
      onOpenChange: handleOpenChange,
      department: mockDepartment,
    })

    expect(hook.isEdit).toBe(true)
    expect(hook.title).toBe("department.edit.title")
    expect(hook.submitLabel).toBe("department.edit.submit")
  })

  it("handleClose resets form state when sheet closes", () => {
    const handleOpenChange = vi.fn()
    const hook = useDepartmentForm({
      open: true,
      onOpenChange: handleOpenChange,
    })

    hook.handleClose(false)
    expect(handleOpenChange).toHaveBeenCalledWith(false)
    expect(mockReset).toHaveBeenCalledWith({
      name: "",
      code: "",
      description: "",
    })
  })

  it("submits create mutation successfully in create mode", async () => {
    const handleOpenChange = vi.fn()
    mockAddMutateAsync.mockResolvedValueOnce({ id: "new-dept" })

    const hook = useDepartmentForm({
      open: true,
      onOpenChange: handleOpenChange,
    })

    hook.handleFormSubmit()
    await new Promise((r) => setTimeout(r, 0))

    expect(mockAddMutateAsync).toHaveBeenCalledWith({
      name: "Engineering",
      code: "ENG",
      description: "Core platform team",
    })
    expect(handleOpenChange).toHaveBeenCalledWith(false)
    expect(toast.success).toHaveBeenCalledWith("department.toast.created")
  })

  it("submits update mutation successfully in edit mode", async () => {
    const handleOpenChange = vi.fn()
    mockUpdateMutateAsync.mockResolvedValueOnce({ id: "dept-123" })

    const hook = useDepartmentForm({
      open: true,
      onOpenChange: handleOpenChange,
      department: mockDepartment,
    })

    hook.handleFormSubmit()
    await new Promise((r) => setTimeout(r, 0))

    expect(mockUpdateMutateAsync).toHaveBeenCalledWith({
      id: "dept-123",
      input: {
        name: "Engineering",
        code: "ENG",
        description: "Core platform team",
      },
    })
    expect(handleOpenChange).toHaveBeenCalledWith(false)
    expect(toast.success).toHaveBeenCalledWith("department.toast.updated")
  })

  it("handles server conflicts when updating", async () => {
    const handleOpenChange = vi.fn()
    mockUpdateMutateAsync.mockRejectedValueOnce(
      new ApiError({
        code: "DEPARTMENT_NAME_EXISTS",
        message: "A department with this name already exists",
        status: 409,
        action: "update department",
      })
    )

    const hook = useDepartmentForm({
      open: true,
      onOpenChange: handleOpenChange,
      department: mockDepartment,
    })

    hook.handleFormSubmit()
    await new Promise((r) => setTimeout(r, 0))

    expect(mockSetError).toHaveBeenCalledWith("name", {
      type: "server",
      message: "department.errors.nameExists",
    })
    expect(handleOpenChange).not.toHaveBeenCalled()
  })

  it("uses custom onSubmit if passed", async () => {
    const handleOpenChange = vi.fn()
    const customSubmit = vi.fn().mockResolvedValueOnce(undefined)

    const hook = useDepartmentForm({
      open: true,
      onOpenChange: handleOpenChange,
      onSubmit: customSubmit,
    })

    hook.handleFormSubmit()
    await new Promise((r) => setTimeout(r, 0))

    expect(customSubmit).toHaveBeenCalledWith({
      name: "Engineering",
      code: "ENG",
      description: "Core platform team",
    })
    expect(handleOpenChange).toHaveBeenCalledWith(false)
  })
})
