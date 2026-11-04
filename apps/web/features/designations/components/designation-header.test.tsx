import { GRANT_ALL, type MeResponse } from "@krew/contracts-access-control"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { LocalsProvider } from "@krew/locals/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { DesignationHeader } from "./designation-header"

describe("DesignationHeader with <HasPermission>", () => {
  const baseMe: MeResponse = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "User",
    email: "user@example.com",
    phoneNumber: "+1000000000",
    designationId: null,
    role: "employee",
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
          <DesignationHeader
            searchQuery=""
            onSearchChange={() => {}}
            onAddClick={() => {}}
          />
        </LocalsProvider>
      </QueryClientProvider>
    )
  }

  it("hides Add button when user lacks designations.create", () => {
    const html = renderHeader({
      ...baseMe,
      rules: {
        designations: {
          view: ["all"],
        },
      },
    })

    expect(html).not.toContain("Plus")
    expect(html).not.toContain("Add Designation")
  })

  it("shows Add button when user has designations.create", () => {
    const html = renderHeader({
      ...baseMe,
      rules: {
        designations: {
          view: ["all"],
          create: ["all"],
        },
      },
    })

    expect(html).toContain("Add Designation")
  })

  it("shows Add button for super_admin role with GRANT_ALL", () => {
    const html = renderHeader({
      ...baseMe,
      role: "super_admin",
      rules: GRANT_ALL,
    })

    expect(html).toContain("Add Designation")
  })
})
