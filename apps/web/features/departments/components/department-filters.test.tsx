import { LocalsProvider } from "@krew/locals/client"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import {
  DepartmentFilters,
  type DepartmentFiltersProps,
} from "./department-filters"

describe("DepartmentFilters", () => {
  const renderFilters = (props: Partial<DepartmentFiltersProps> = {}) => {
    return renderToString(
      <LocalsProvider>
        <DepartmentFilters
          search=""
          onSearchChange={() => {}}
          status="active"
          onStatusChange={() => {}}
          {...props}
        />
      </LocalsProvider>
    )
  }

  it("renders status tabs with active and archived options", () => {
    const html = renderFilters()
    expect(html).toContain("Active")
    expect(html).toContain("Archived")
  })

  it("renders search input with placeholder", () => {
    const html = renderFilters({ search: "" })
    expect(html).toContain('data-testid="department-search-input"')
    expect(html).toContain('placeholder="Search departments..."')
  })

  it("renders clear button when search is non-empty", () => {
    const html = renderFilters({ search: "Engineering" })
    expect(html).toContain('value="Engineering"')
    expect(html).toContain('aria-label="Clear search"')
  })

  it("shows discard button when search is active and onClearFilters is provided", () => {
    const html = renderFilters({
      search: "Eng",
      status: "active",
      onClearFilters: () => {},
    })
    expect(html).toContain('data-testid="clear-filters-btn"')
    expect(html).toContain("Discard")
  })

  it("shows discard button when status is archived and onClearFilters is provided", () => {
    const html = renderFilters({
      search: "",
      status: "archived",
      onClearFilters: () => {},
    })
    expect(html).toContain('data-testid="clear-filters-btn"')
    expect(html).toContain("Discard")
  })

  it("does not show discard button when no filters are active", () => {
    const html = renderFilters({
      search: "",
      status: "active",
      onClearFilters: () => {},
    })
    expect(html).not.toContain('data-testid="clear-filters-btn"')
  })
})
