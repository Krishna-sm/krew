import { describe, expect, it } from "vitest"
import {
  isGroupActive,
  isNavGroup,
  isRouteActive,
  NAVIGATION_ROUTES,
  type NavGroupConfig,
  type NavItemConfig,
} from "./navigation-route"

describe("navigation-route", () => {
  describe("isRouteActive", () => {
    it("handles root route exact matching", () => {
      expect(isRouteActive("/", "/")).toBe(true)
      expect(isRouteActive("/departments", "/")).toBe(false)
      expect(isRouteActive("/overview", "/")).toBe(false)
    })

    it("matches subroutes correctly when exact is false", () => {
      expect(isRouteActive("/departments", "/departments")).toBe(true)
      expect(isRouteActive("/departments/engineering", "/departments")).toBe(
        true
      )
      expect(isRouteActive("/departments-archive", "/departments")).toBe(false)
    })

    it("requires exact match when exact is true", () => {
      expect(
        isRouteActive("/departments/engineering", "/departments", true)
      ).toBe(false)
      expect(isRouteActive("/departments", "/departments", true)).toBe(true)
    })
  })

  describe("isNavGroup", () => {
    it("identifies groups correctly", () => {
      const item: NavItemConfig = {
        id: "item-1",
        label: "Item",
        href: "/",
      }
      const group: NavGroupConfig = {
        id: "group-1",
        label: "Group",
        items: [item],
      }

      expect(isNavGroup(item)).toBe(false)
      expect(isNavGroup(group)).toBe(true)
    })
  })

  describe("isGroupActive", () => {
    const group: NavGroupConfig = {
      id: "org",
      label: "Organization",
      items: [
        { id: "dept", label: "Departments", href: "/departments" },
        { id: "teams", label: "Teams", href: "/teams" },
      ],
    }

    it("returns true if any item matches", () => {
      expect(isGroupActive("/departments", group)).toBe(true)
      expect(isGroupActive("/teams/core", group)).toBe(true)
    })

    it("returns false if no items match", () => {
      expect(isGroupActive("/", group)).toBe(false)
      expect(isGroupActive("/settings", group)).toBe(false)
    })
  })

  describe("NAVIGATION_ROUTES", () => {
    it("contains overview and departments routes", () => {
      const ids = NAVIGATION_ROUTES.map((r) => r.id)
      expect(ids).toContain("overview")
      expect(ids).toContain("departments")
    })
  })
})
