import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import { ApiError } from "@krew/infra/api-error"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { useDesignationForm } from "./use-designation-form"

const mockAddMutateAsync = vi.fn()
const mockUpdateMutateAsync = vi.fn()

vi.mock("../api/designation-queries", () => ({
  useAddDesignationMutation: () => ({
    mutateAsync: mockAddMutateAsync,
    isPending: false,
  }),
  useUpdateDesignationMutation: () => ({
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
          name: "Senior Software Engineer",
          description: "Core architecture",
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

const mockDesignation: DesignationSummaryResponse = {
  id: "desig-123",
  name: "Senior Software Engineer",
  description: "Core architecture",
  headcount: 5,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  archivedAt: null,
  remark: null,
}

describe("useDesignationForm", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    formErrors = {}
    withHooks()
  })

  it("initializes in create mode with empty default values", () => {
    const hook = useDesignationForm({
      open: true,
      onOpenChange: vi.fn(),
    })

    expect(hook.isEdit).toBe(false)
    expect(hook.title).toBe("designation.create.title")
    expect(hook.submitLabel).toBe("designation.create.submit")
  })

  it("initializes in edit mode when designation is provided", () => {
    const hook = useDesignationForm({
      open: true,
      onOpenChange: vi.fn(),
      designation: mockDesignation,
    })

    expect(hook.isEdit).toBe(true)
    expect(hook.title).toBe("designation.edit.title")
    expect(hook.submitLabel).toBe("designation.edit.submit")
  })

  it("submits create form and shows toast on success", async () => {
    mockAddMutateAsync.mockResolvedValueOnce({ id: "desig-new" })
    const onOpenChange = vi.fn()

    const hook = useDesignationForm({
      open: true,
      onOpenChange,
    })

    await hook.handleFormSubmit()

    expect(mockAddMutateAsync).toHaveBeenCalledWith({
      name: "Senior Software Engineer",
      description: "Core architecture",
    })
    expect(toast.success).toHaveBeenCalledWith("designation.toast.created")
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("submits update form and shows toast on success", async () => {
    mockUpdateMutateAsync.mockResolvedValueOnce({ id: "desig-123" })
    const onOpenChange = vi.fn()

    const hook = useDesignationForm({
      open: true,
      onOpenChange,
      designation: mockDesignation,
    })

    await hook.handleFormSubmit()

    expect(mockUpdateMutateAsync).toHaveBeenCalledWith({
      id: "desig-123",
      input: {
        name: "Senior Software Engineer",
        description: "Core architecture",
      },
    })
    expect(toast.success).toHaveBeenCalledWith("designation.toast.updated")
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("applies conflict error inline when backend returns 409 DESIGNATION_NAME_EXISTS", async () => {
    mockAddMutateAsync.mockRejectedValueOnce(
      new ApiError("A designation with this name already exists.", {
        code: "DESIGNATION_NAME_EXISTS",
        status: 409,
      })
    )

    const hook = useDesignationForm({
      open: true,
      onOpenChange: vi.fn(),
    })

    await hook.handleFormSubmit()

    expect(mockSetError).toHaveBeenCalledWith("name", {
      type: "server",
      message: "designation.errors.nameExists",
    })
  })
})
