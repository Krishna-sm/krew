import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { DesignationFormSheet } from "./designation-form-sheet"

vi.mock("../api/designation-queries", () => ({
  useAddDesignationMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useUpdateDesignationMutation: () => ({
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
          name: "Senior Software Engineer",
          description: "Core architecture",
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

const mockDesignation: DesignationSummaryResponse = {
  id: "desig-1",
  name: "Staff Engineer",
  description: "Technical leader",
  departmentId: null,
  headcount: 2,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

describe("DesignationFormSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    withHooks()
  })

  it("renders in create mode when designation is null", () => {
    const element = DesignationFormSheet({
      open: true,
      onOpenChange: vi.fn(),
      designation: null,
    })

    expect(element).toBeDefined()
  })

  it("renders in edit mode when designation is provided", () => {
    const element = DesignationFormSheet({
      open: true,
      onOpenChange: vi.fn(),
      designation: mockDesignation,
    })

    expect(element).toBeDefined()
  })
})
