import { GRANT_ALL, type MeResponse } from "@krew/contracts-access-control"
import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { LocalsProvider } from "@krew/locals/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { DesignationTable } from "./designation-table"

describe("DesignationTable", () => {
  const baseMe: MeResponse = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Admin User",
    email: "admin@example.com",
    phoneNumber: "+1000000000",
    designationId: null,
    role: "super_admin",
    manager: null,
    rules: GRANT_ALL,
  }

  const mockDesignations: DesignationSummaryResponse[] = [
    {
      id: "11111111-1111-4111-8111-111111111111",
      name: "Engineering Lead",
      description: "Leads engineering squads and architecture",
      departmentId: null,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: null,
      archivedAt: null,
      remark: null,
      headcount: 5,
    },
    {
      id: "22222222-2222-4222-8222-222222222222",
      name: "Product Designer",
      description: null,
      departmentId: null,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: null,
      archivedAt: "2026-02-01T00:00:00.000Z",
      remark: "Role discontinued",
      headcount: 0,
    },
  ]

  const renderTable = (
    designations: DesignationSummaryResponse[],
    isLoading = false,
    meData: MeResponse = baseMe
  ) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })

    queryClient.setQueryData(ME_QUERY_KEY, meData)

    return renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <DesignationTable
            designations={designations}
            isLoading={isLoading}
            onEdit={() => {}}
            onArchive={() => {}}
            onUnarchive={() => {}}
            onTransferMembers={() => {}}
          />
        </LocalsProvider>
      </QueryClientProvider>
    )
  }

  it("renders active designations correctly with headcount and description", () => {
    const html = renderTable(mockDesignations)

    expect(html).toContain("Engineering Lead")
    expect(html).toContain("Leads engineering squads and architecture")
    expect(html).toContain("5")
    expect(html).toContain("Product Designer")
  })

  it("renders empty state when designations list is empty", () => {
    const html = renderTable([])

    expect(html).toContain("No designations found")
  })

  it("renders skeleton loader when isLoading is true", () => {
    const html = renderTable([], true)

    expect(html).toContain('aria-busy="true"')
    expect(html).toContain("skeleton-shimmer")
  })

  it("renders status badges for active and archived", () => {
    const html = renderTable(mockDesignations)

    expect(html).toContain("Active")
    expect(html).toContain("Archived")
  })
})
