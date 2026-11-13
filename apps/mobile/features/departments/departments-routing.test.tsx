import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import DepartmentSlugRoute from "@/app/(main)/departments/[slug]"
import DepartmentsRoute from "@/app/(main)/departments/index"

let mockParams: Record<string, string> = { slug: "engineering" }

vi.mock("expo-router", () => ({
  useLocalSearchParams: () => mockParams,
  router: {
    back: vi.fn(),
    push: vi.fn(),
  },
}))

vi.mock("@/lib/access-control", () => ({
  HasPermission: ({ children }: { children: React.ReactNode }) => children,
  usePermissions: () => ({
    hasPermission: () => true,
    isLoading: false,
  }),
}))

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    useSession: () => ({ data: { user: { id: "1" } }, isPending: false }),
    getCookie: () => Promise.resolve(""),
  },
}))

vi.mock("@/features/departments", () => ({
  DepartmentsScreen: () => React.createElement("DepartmentsScreenMock"),
}))

vi.mock("@/features/designations", () => ({
  DesignationsScreen: (props: { departmentSlug?: string }) =>
    React.createElement("DesignationsScreenMock", props),
}))

describe("Departments Routing", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockParams = { slug: "engineering" }
  })

  it("DepartmentsRoute renders DepartmentsScreen", () => {
    const element = DepartmentsRoute()
    expect(element.type).toBeDefined()
  })

  it("DepartmentSlugRoute extracts slug from useLocalSearchParams and passes to DesignationsScreen", () => {
    mockParams = { slug: "platform" }
    const element = DepartmentSlugRoute()
    expect(element.props.departmentSlug).toBe("platform")
  })
})
