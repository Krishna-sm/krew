import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { DesignationPageContent } from "./designation-page-content"

let mockSlug: string | undefined = "engineering"
const mockPush = vi.fn()

vi.mock("next/navigation", () => ({
  useParams: () => ({ slug: mockSlug }),
  useRouter: () => ({ push: mockPush }),
  usePathname: () => "/departments/engineering",
  useSearchParams: () => new URLSearchParams(),
}))

vi.mock("@/lib/access-control", () => ({
  HasPermission: ({ children }: { children: React.ReactNode }) => children,
}))

let mockDepartmentLoading = false
let mockDepartmentError = false
let mockDepartmentData: { id: string; name: string } | null = {
  id: "dept-1",
  name: "Engineering",
}

vi.mock("@/features/departments/api/department-queries", () => ({
  useDepartmentBySlugQuery: () => ({
    data: mockDepartmentData,
    isLoading: mockDepartmentLoading,
    isError: mockDepartmentError,
  }),
}))

vi.mock("../api/designation-queries", () => ({
  useDesignationsQuery: () => ({
    data: [],
    isLoading: false,
    isFetching: false,
  }),
  useAddDesignationMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateDesignationMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useArchiveDesignationMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useUnarchiveDesignationMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useTransferMembersMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useDeleteDesignationMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}))

function renderContent() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return renderToString(
    <QueryClientProvider client={queryClient}>
      <DesignationPageContent />
    </QueryClientProvider>
  )
}

describe("DesignationPageContent (Web)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSlug = "engineering"
    mockDepartmentLoading = false
    mockDepartmentError = false
    mockDepartmentData = { id: "dept-1", name: "Engineering" }
  })

  it("renders designations view when department exists", () => {
    const html = renderContent()
    expect(html).not.toContain('data-testid="department-not-found-state"')
  })

  it("renders EmptyState and hides designations view when department slug is not found", () => {
    mockDepartmentData = null
    mockDepartmentError = true

    const html = renderContent()
    expect(html).toContain('data-testid="department-not-found-state"')
    expect(html).toContain("Department not found")
    expect(html).toContain('data-testid="back-to-departments-btn"')
  })
})
