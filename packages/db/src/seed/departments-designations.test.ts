import { describe, expect, it } from "vitest"

import {
  RAW_DEPARTMENT_NAMES,
  RAW_DESIGNATION_NAMES,
  seedDepartmentsAndDesignations,
} from "./departments-designations"

describe("seedDepartmentsAndDesignations definitions", () => {
  it("provides 100+ unique department definitions", () => {
    expect(RAW_DEPARTMENT_NAMES.length).toBeGreaterThanOrEqual(100)
    const unique = new Set(RAW_DEPARTMENT_NAMES.map((n) => n.toLowerCase()))
    expect(unique.size).toBe(RAW_DEPARTMENT_NAMES.length)
  })

  it("provides 100+ unique designation definitions", () => {
    expect(RAW_DESIGNATION_NAMES.length).toBeGreaterThanOrEqual(100)
    const unique = new Set(RAW_DESIGNATION_NAMES.map((n) => n.toLowerCase()))
    expect(unique.size).toBe(RAW_DESIGNATION_NAMES.length)
  })

  it("exports seedDepartmentsAndDesignations function", () => {
    expect(typeof seedDepartmentsAndDesignations).toBe("function")
  })
})
