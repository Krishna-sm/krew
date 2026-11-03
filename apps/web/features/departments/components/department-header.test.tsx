import type { MeResponse } from "@krew/contracts-access-control"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { LocalsProvider } from "@krew/locals/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { DepartmentHeader } from "./department-header"

describe("DepartmentHeader with <HasPermission>", () => {
  const baseMe: MeResponse = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "User",
    email: "user@example.com",
    phoneNumber: "+1000000000",
    role: {
      id: "00000000-0000-4000-8000-000000000002",
      name: "employee",
      locked: false,
    },
    rules: {},
  }

  const renderHeader = (meData?: MeResponse) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })

    if (meData) {
      queryClient.setQueryData(ME_QUERY_KEY, meData)
    }

    return renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <DepartmentHeader
            searchQuery=""
            onSearchChange={() => {}}
            onAddClick={() => {}}
          />
        </LocalsProvider>
      </QueryClientProvider>
    )
  }

  it("hides Add button when user lacks departments.create", () => {
    const html = renderHeader({
      ...baseMe,
      rules: {
        departments: {
          view: ["all"],
        },
      },
    })

    expect(html).not.toContain("Plus")
    expect(html).not.toContain("Add Department")
  })

  it("shows Add button when user has departments.create", () => {
    const html = renderHeader({
      ...baseMe,
      rules: {
        departments: {
          view: ["all"],
          create: ["all"],
        },
      },
    })

    expect(html).toContain("Add Department")
  })

  it("shows Add button for locked role even without explicit rules", () => {
    const html = renderHeader({
      ...baseMe,
      role: {
        id: "00000000-0000-4000-8000-000000000003",
        name: "super_admin",
        locked: true,
      },
      rules: {},
    })

    expect(html).toContain("Add Department")
  })
})
