import type { MeResponse } from "@krew/contracts-access-control"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { createAccessControlClient, ME_QUERY_KEY } from "./index"

describe("AccessControlClient (<HasPermission> and usePermissions)", () => {
  const baseUser: MeResponse = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Test User",
    email: "test@example.com",
    phoneNumber: "+1234567890",
    role: {
      id: "00000000-0000-4000-8000-000000000002",
      name: "manager",
      locked: false,
    },
    rules: {
      departments: {
        view: ["all"],
      },
    },
  }

  const setup = (cachedData?: MeResponse) => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          staleTime: Infinity,
        },
      },
    })

    if (cachedData) {
      queryClient.setQueryData(ME_QUERY_KEY, cachedData)
    }

    const client = createAccessControlClient({
      fetchMe: async () => cachedData ?? baseUser,
    })

    const Wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )

    return { client, Wrapper }
  }

  it("renders loading while /me is pending", () => {
    // No pre-cached data in QueryClient, query starts pending
    const { client, Wrapper } = setup()
    const { HasPermission } = client

    const htmlWithLoading = renderToString(
      <Wrapper>
        <HasPermission
          resource="departments"
          action="create"
          loading={<span id="loading">Loading...</span>}
          fallback={<span id="fallback">Fallback</span>}
        >
          <span id="child">Child</span>
        </HasPermission>
      </Wrapper>
    )

    expect(htmlWithLoading).toContain("Loading...")
    expect(htmlWithLoading).not.toContain("Child")
    expect(htmlWithLoading).not.toContain("Fallback")

    // When loading prop is omitted, it defaults to null
    const htmlWithoutLoading = renderToString(
      <Wrapper>
        <HasPermission
          resource="departments"
          action="create"
          fallback={<span id="fallback">Fallback</span>}
        >
          <span id="child">Child</span>
        </HasPermission>
      </Wrapper>
    )

    expect(htmlWithoutLoading).toBe("")
  })

  it("renders fallback without the rule", () => {
    const { client, Wrapper } = setup({
      ...baseUser,
      rules: {
        departments: {
          view: ["all"],
          // create is missing
        },
      },
    })
    const { HasPermission } = client

    const html = renderToString(
      <Wrapper>
        <HasPermission
          resource="departments"
          action="create"
          fallback={<span id="denied">No Access</span>}
        >
          <span id="allowed">Allowed</span>
        </HasPermission>
      </Wrapper>
    )

    expect(html).toContain("No Access")
    expect(html).not.toContain("Allowed")
  })

  it("renders children with the rule", () => {
    const { client, Wrapper } = setup({
      ...baseUser,
      rules: {
        departments: {
          create: ["all"],
        },
      },
    })
    const { HasPermission } = client

    const html = renderToString(
      <Wrapper>
        <HasPermission
          resource="departments"
          action="create"
          fallback={<span id="denied">No Access</span>}
        >
          <span id="allowed">Allowed</span>
        </HasPermission>
      </Wrapper>
    )

    expect(html).toContain("Allowed")
    expect(html).not.toContain("No Access")
  })

  it("renders children for the locked role even without explicit rules", () => {
    const { client, Wrapper } = setup({
      ...baseUser,
      role: {
        id: "00000000-0000-4000-8000-000000000003",
        name: "super_admin",
        locked: true,
      },
      rules: {}, // empty rules, but role is locked
    })
    const { HasPermission } = client

    const html = renderToString(
      <Wrapper>
        <HasPermission
          resource="departments"
          action="create"
          fallback={<span id="denied">No Access</span>}
        >
          <span id="allowed">SuperAdmin Allowed</span>
        </HasPermission>
      </Wrapper>
    )

    expect(html).toContain("SuperAdmin Allowed")
    expect(html).not.toContain("No Access")
  })

  it("usePermissions returns user, rules, hasPermission, isLoading and error", () => {
    const { client, Wrapper } = setup(baseUser)

    let hookResult: ReturnType<typeof client.usePermissions> | undefined

    function Consumer() {
      hookResult = client.usePermissions()
      return <div>consumer</div>
    }

    renderToString(
      <Wrapper>
        <Consumer />
      </Wrapper>
    )

    expect(hookResult).toBeDefined()
    expect(hookResult?.isLoading).toBe(false)
    expect(hookResult?.error).toBeNull()
    expect(hookResult?.user).toEqual({
      id: baseUser.id,
      name: baseUser.name,
      email: baseUser.email,
      phoneNumber: baseUser.phoneNumber,
      role: baseUser.role,
    })
    expect(hookResult?.rules).toEqual(baseUser.rules)
    expect(hookResult?.hasPermission("departments", "view")).toBe(true)
    expect(hookResult?.hasPermission("departments", "create")).toBe(false)
  })
})
