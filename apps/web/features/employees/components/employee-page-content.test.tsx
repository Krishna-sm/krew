import { GRANT_ALL, type MeResponse } from "@krew/contracts-access-control"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { LocalsProvider } from "@krew/locals/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { EmployeePageContent } from "./employee-page-content"

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}))

describe("EmployeePageContent", () => {
  const baseMe: MeResponse = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Admin User",
    email: "admin@krew.test",
    phoneNumber: "+919876543210",
    designationId: null,
    role: "admin",
    rules: {},
  }

  const renderContent = (meData?: MeResponse) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })

    if (meData) {
      queryClient.setQueryData(ME_QUERY_KEY, meData)
    }

    return renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <EmployeePageContent />
        </LocalsProvider>
      </QueryClientProvider>
    )
  }

  it("hides Create Employee button when user lacks employees.create", () => {
    const html = renderContent({
      ...baseMe,
      rules: {
        departments: { view: ["all"] },
      },
    })

    expect(html).not.toContain('data-testid="create-employee-btn"')
    expect(html).toContain("No employees listed yet")
  })

  it("shows Create Employee button when user has employees.create", () => {
    const html = renderContent({
      ...baseMe,
      rules: {
        employees: {
          create: ["all"],
        },
      },
    })

    expect(html).toContain('data-testid="create-employee-btn"')
    expect(html).toContain(">Create<")
    expect(html).toContain("No employees listed yet")
  })

  it("shows Create Employee button for super_admin with GRANT_ALL", () => {
    const html = renderContent({
      ...baseMe,
      role: "super_admin",
      rules: GRANT_ALL,
    })

    expect(html).toContain('data-testid="create-employee-btn"')
    expect(html).toContain(">Create<")
  })
})
