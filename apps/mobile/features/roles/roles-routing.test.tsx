import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import RoleDetailRoute from "@/app/(main)/roles/[id]"
import RolesRoute from "@/app/(main)/roles/index"

let mockParams: Record<string, string> = { id: "role-1" }

vi.mock("expo-router", () => ({
  useLocalSearchParams: () => mockParams,
  router: {
    back: vi.fn(),
    push: vi.fn(),
  },
}))

vi.mock("@/features/roles", () => ({
  RolesScreen: () => React.createElement("RolesScreenMock"),
  RoleDetailScreen: (props: { roleId?: string }) =>
    React.createElement("RoleDetailScreenMock", props),
}))

describe("Roles Routing", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockParams = { id: "role-1" }
  })

  it("RolesRoute renders RolesScreen", () => {
    const element = RolesRoute()
    expect(element.type).toBeDefined()
  })

  it("RoleDetailRoute extracts id from useLocalSearchParams and passes to RoleDetailScreen", () => {
    mockParams = { id: "role-super-admin" }
    const element = RoleDetailRoute()
    expect(element.props.roleId).toBe("role-super-admin")
  })
})
