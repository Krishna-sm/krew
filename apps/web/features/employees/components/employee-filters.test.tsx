import { LocalsProvider } from "@krew/locals/client"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { EmployeeFilters, type EmployeeFiltersProps } from "./employee-filters"

describe("EmployeeFilters", () => {
  const defaultProps: EmployeeFiltersProps = {
    search: "",
    onSearchChange: () => {},
    status: "active",
    onStatusChange: () => {},
    departmentId: undefined,
    onDepartmentChange: () => {},
    designationId: undefined,
    onDesignationChange: () => {},
    roleId: undefined,
    onRoleChange: () => {},
    onClearFilters: () => {},
    departments: [{ id: "dept-1", name: "Engineering" }],
    designations: [{ id: "desig-1", name: "Engineer" }],
    roles: [{ id: "role-1", name: "employee" }],
  }

  const renderFilters = (props: Partial<EmployeeFiltersProps> = {}) => {
    return renderToString(
      <LocalsProvider>
        <EmployeeFilters {...defaultProps} {...props} />
      </LocalsProvider>
    )
  }

  it("renders search input with placeholder without ellipsis", () => {
    const html = renderFilters({ search: "" })
    expect(html).toContain('data-testid="employee-search-input"')
    expect(html).toContain('placeholder="Search employees"')
  })

  it("renders 'All' for department and designation select options", () => {
    const html = renderFilters()
    expect(html).toContain("All")
    expect(html).toContain("All Roles")
  })

  it("disables select when item count is 0", () => {
    const html = renderFilters({
      departments: [],
      designations: [],
      roles: [],
    })
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*aria-label="Department"/)
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*aria-label="Designation"/)
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*aria-label="Role"/)
  })

  it("disables designation filter until department is selected", () => {
    const html = renderFilters({
      departmentId: undefined,
      designations: [{ id: "desig-1", name: "Engineer" }],
    })
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*aria-label="Designation"/)
  })

  it("enables designation filter when department is selected and designations exist", () => {
    const html = renderFilters({
      departmentId: "dept-1",
      designations: [{ id: "desig-1", name: "Engineer" }],
    })
    expect(html).not.toMatch(
      /<button[^>]*disabled=""[^>]*aria-label="Designation"/
    )
  })

  it("enables select when item count is greater than 0 and department is selected", () => {
    const html = renderFilters({
      departmentId: "dept-1",
      departments: [{ id: "dept-1", name: "Engineering" }],
      designations: [{ id: "desig-1", name: "Engineer" }],
      roles: [{ id: "role-1", name: "employee" }],
    })
    expect(html).not.toMatch(
      /<button[^>]*disabled=""[^>]*aria-label="Department"/
    )
    expect(html).not.toMatch(
      /<button[^>]*disabled=""[^>]*aria-label="Designation"/
    )
    expect(html).not.toMatch(/<button[^>]*disabled=""[^>]*aria-label="Role"/)
  })

  it("shows discard button when search or filter is active", () => {
    const html = renderFilters({
      departmentId: "dept-1",
    })
    expect(html).toContain('data-testid="clear-filters-btn"')
    expect(html).toContain("Discard")
  })
})
