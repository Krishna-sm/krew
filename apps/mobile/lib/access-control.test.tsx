import { GRANT_ALL, type MeResponse } from "@krew/contracts-access-control"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { Typography } from "@krew/ui-native/components/typography"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { HasPermission } from "./access-control"

describe("mobile access-control (<HasPermission>)", () => {
  const baseMe: MeResponse = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Mobile User",
    email: "mobile@example.com",
    phoneNumber: "+1999999999",
    role: "employee",
    rules: {
      departments: {
        view: ["all"],
      },
    },
  }

  const renderComponent = (meData?: MeResponse) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })

    if (meData) {
      queryClient.setQueryData(ME_QUERY_KEY, meData)
    }

    return renderToString(
      <QueryClientProvider client={queryClient}>
        <HasPermission
          resource="departments"
          action="create"
          fallback={<Typography>Fallback No Permission</Typography>}
        >
          <Typography>Create Department</Typography>
        </HasPermission>
      </QueryClientProvider>
    )
  }

  it("renders fallback when actor lacks the permission", () => {
    const html = renderComponent(baseMe)
    expect(html).toContain("Fallback No Permission")
    expect(html).not.toContain("Create Department")
  })

  it("renders children when actor holds the permission", () => {
    const html = renderComponent({
      ...baseMe,
      rules: {
        departments: {
          view: ["all"],
          create: ["all"],
        },
      },
    })
    expect(html).toContain("Create Department")
    expect(html).not.toContain("Fallback No Permission")
  })

  it("renders children for the super_admin role with GRANT_ALL", () => {
    const html = renderComponent({
      ...baseMe,
      role: "super_admin",
      rules: GRANT_ALL,
    })
    expect(html).toContain("Create Department")
    expect(html).not.toContain("Fallback No Permission")
  })
})
