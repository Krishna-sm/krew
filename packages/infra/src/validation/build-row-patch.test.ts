import { describe, expect, it } from "vitest"
import { buildRowPatch } from "./build-row-patch"

describe("buildRowPatch", () => {
  describe("value comparison", () => {
    it("treats null as a changed leaf", () => {
      const before: { metadata: null | { lastModifiedBy: string } } = {
        metadata: null,
      }
      const after: { metadata: null | { lastModifiedBy: string } } = {
        metadata: { lastModifiedBy: "usr_01" },
      }
      expect(buildRowPatch(before, after)).toEqual({
        metadata: { lastModifiedBy: "usr_01" },
      })
    })

    it("skips identical object references", () => {
      const profile = { firstName: "Amit" }
      const before = { profile, loginAttempts: 0 }
      const after = { profile, loginAttempts: 0 }
      expect(buildRowPatch(before, after)).toEqual({})
    })

    it("evaluates equal and unequal Dates", () => {
      const d1 = new Date("2026-06-05T12:00:00Z")
      const d2 = new Date("2026-06-05T12:00:00Z")
      const d3 = new Date("2026-06-06T12:00:00Z")

      expect(
        buildRowPatch({ transactionDate: d1 }, { transactionDate: d2 })
      ).toEqual({})
      expect(
        buildRowPatch({ transactionDate: d1 }, { transactionDate: d3 })
      ).toEqual({ transactionDate: d3 })
    })

    it("skips structurally equal objects with different references", () => {
      const before = {
        taxConfig: { type: "gst" as const, rate: "18" },
      }
      const after = {
        taxConfig: { type: "gst" as const, rate: "18" },
      }
      expect(buildRowPatch(before, after)).toEqual({})
    })

    it("skips structurally equal arrays with different references", () => {
      const before = { roles: ["manager", "operator"] }
      const after = { roles: ["manager", "operator"] }
      expect(buildRowPatch(before, after)).toEqual({})
    })
  })

  describe("column-level patch", () => {
    it("skips fields that are equal", () => {
      const before = { email: "admin@mmi.com", role: "admin" }
      const after = { email: "admin@mmi.com", role: "admin" }
      expect(buildRowPatch(before, after)).toEqual({})
    })

    it("skips decimal string fields that differ only by padding", () => {
      const before = { amount: "100.000000", quantity: "-10.000000" }
      const after = { amount: "100.00", quantity: "-10" }
      expect(buildRowPatch(before, after)).toEqual({})
    })

    it("identifies changed fields and builds a partial patch", () => {
      const before = { name: "Station 01", location: "Downtown", active: true }
      const after = { name: "Station 01", location: "Uptown", active: false }
      expect(buildRowPatch(before, after)).toEqual({
        location: "Uptown",
        active: false,
      })
    })

    it("replaces nested plain records with the full after value", () => {
      const before = {
        stationName: "North Petrol",
        address: { city: "Mathura", zip: "10001" },
      }
      const after = {
        stationName: "North Petrol",
        address: { city: "Vrindavan", zip: "10001" },
      }
      expect(buildRowPatch(before, after)).toEqual({
        address: { city: "Vrindavan", zip: "10001" },
      })
    })

    it("replaces arrays as full column values when contents change", () => {
      const before = { roles: ["manager", "operator"] }
      const after = { roles: ["manager", "admin"] }
      expect(buildRowPatch(before, after)).toEqual({
        roles: ["manager", "admin"],
      })
    })

    it("replaces nullable columns when set or cleared", () => {
      expect(
        buildRowPatch({ type: null as string | null }, { type: "ad" })
      ).toEqual({ type: "ad" })

      expect(
        buildRowPatch({ type: "ad" as string | null }, { type: null })
      ).toEqual({ type: null })
    })
  })
})
