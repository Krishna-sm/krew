import { LocalsProvider } from "@krew/locals/client"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import {
  DesignationFilters,
  type DesignationFiltersProps,
} from "./designation-filters"

describe("DesignationFilters", () => {
  const renderFilters = (props: Partial<DesignationFiltersProps> = {}) => {
    return renderToString(
      <LocalsProvider>
        <DesignationFilters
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
    expect(html).toContain('data-testid="designation-search-input"')
    expect(html).toContain('placeholder="Search designations..."')
  })

  it("renders clear button when search is non-empty", () => {
    const html = renderFilters({ search: "Architect" })
    expect(html).toContain('value="Architect"')
    expect(html).toContain('aria-label="Clear search"')
  })

  it("shows discard button when search is active and onClearFilters is provided", () => {
    const html = renderFilters({
      search: "Arch",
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
