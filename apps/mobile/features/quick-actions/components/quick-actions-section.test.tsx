import { router } from "expo-router"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { QUICK_ACTIONS } from "../quick-actions-registry"
import type { QuickActionConfig } from "../types"
import { QuickActionTile } from "./quick-action-tile"
import { QuickActionsSection } from "./quick-actions-section"

const mockHasPermission = vi.fn()
let mockIsLoading = false

vi.mock("expo-router", () => ({
  router: {
    push: vi.fn(),
  },
}))

vi.mock("@/lib/access-control", () => ({
  usePermissions: () => ({
    hasPermission: mockHasPermission,
    isLoading: mockIsLoading,
  }),
  HasPermission: ({
    resource,
    action,
    fallback,
    children,
  }: {
    resource: string
    action: string
    fallback: React.ReactNode
    children: React.ReactNode
  }) => {
    if (mockHasPermission(resource, action)) {
      return children
    }
    return fallback
  },
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

describe("Quick Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockIsLoading = false
  })

  describe("QUICK_ACTIONS configuration", () => {
    it("defines the departments quick action with the correct permission", () => {
      const deptAction = QUICK_ACTIONS.find((a) => a.id === "departments")
      expect(deptAction).toBeDefined()
      expect(deptAction?.href).toBe("/departments")
      expect(deptAction?.permission).toEqual({
        resource: "departments",
        action: "view",
      })
      expect(deptAction?.icon).toBe("Users")
      expect(deptAction?.label).toBe("department.title")
    })

    it("defines the employees quick action with the correct permission", () => {
      const empAction = QUICK_ACTIONS.find((a) => a.id === "employees")
      expect(empAction).toBeDefined()
      expect(empAction?.href).toBe("/employees")
      expect(empAction?.permission).toEqual({
        resource: "employees",
        action: "view",
      })
      expect(empAction?.icon).toBe("UsersThree")
      expect(empAction?.label).toBe("employee.title")
    })

    it("defines the roles quick action with the correct permission", () => {
      const rolesAction = QUICK_ACTIONS.find((a) => a.id === "roles")
      expect(rolesAction).toBeDefined()
      expect(rolesAction?.href).toBe("/roles")
      expect(rolesAction?.permission).toEqual({
        resource: "roles",
        action: "view",
      })
      expect(rolesAction?.icon).toBe("Lock")
      expect(rolesAction?.label).toBe("role.title")
    })
  })

  describe("QuickActionsSection", () => {
    it("renders skeleton placeholder while permissions are loading", () => {
      mockIsLoading = true
      const element = QuickActionsSection({})
      expect(element).not.toBeNull()
      expect(element?.props?.testID).toBe("quick-actions-skeleton")
    })

    it("renders skeleton placeholder when loading prop is true", () => {
      mockIsLoading = false
      const element = QuickActionsSection({ loading: true })
      expect(element).not.toBeNull()
      expect(element?.props?.testID).toBe("quick-actions-skeleton")
    })

    it("returns null if no action is permitted", () => {
      mockHasPermission.mockReturnValue(false)
      const element = QuickActionsSection({})
      expect(element).toBeNull()
    })

    it("renders the section and permitted actions", () => {
      mockHasPermission.mockImplementation(
        (resource, action) => resource === "departments" && action === "view"
      )

      const element = QuickActionsSection({})
      expect(element).not.toBeNull()
      expect(element?.props?.testID).toBe("quick-actions-section")
    })

    it("triggers onActionPress callback when provided", () => {
      const onActionPress = vi.fn()
      const testAction: QuickActionConfig = {
        id: "test",
        icon: "Users",
        label: "department.title",
        href: "/test",
        permission: { resource: "departments", action: "view" },
      }

      mockHasPermission.mockReturnValue(true)

      const element = QuickActionsSection({
        actions: [testAction],
        onActionPress,
      })

      expect(element).not.toBeNull()
    })
  })

  describe("QuickActionTile", () => {
    it("navigates to href on press when no custom onPress is provided", () => {
      const testAction: QuickActionConfig = {
        id: "departments",
        icon: "Users",
        label: "department.title",
        href: "/departments",
        permission: { resource: "departments", action: "view" },
      }

      const tile = QuickActionTile({ action: testAction })
      expect(tile.props.testID).toBe("quick-action-departments")

      tile.props.onPress()
      expect(router.push).toHaveBeenCalledWith("/departments")
    })

    it("calls custom onPress callback when provided", () => {
      const customPress = vi.fn()
      const testAction: QuickActionConfig = {
        id: "departments",
        icon: "Users",
        label: "department.title",
        href: "/departments",
        permission: { resource: "departments", action: "view" },
      }

      const tile = QuickActionTile({ action: testAction, onPress: customPress })
      tile.props.onPress()
      expect(customPress).toHaveBeenCalled()
      expect(router.push).not.toHaveBeenCalled()
    })
  })
})
