// @vitest-environment happy-dom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { DataTable, type Column } from "./data-table"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  container = document.createElement("div")
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  document.body.innerHTML = ""
})

async function renderUI(ui: React.ReactNode) {
  await act(async () => {
    root.render(ui)
  })
}

interface TestItem {
  id: string
  name: string
  code: string
}

const mockColumns: Column<TestItem>[] = [
  {
    id: "name",
    header: "Name",
    cell: (row) => row.name,
    minWidth: 150,
    grow: true,
  },
  {
    id: "code",
    header: "Code",
    cell: (row) => row.code,
    minWidth: 100,
  },
]

const mockData: TestItem[] = [
  { id: "1", name: "Engineering", code: "ENG" },
  { id: "2", name: "Human Resources", code: "HR" },
]

describe("DataTable component", () => {
  it("renders desktop table with headers and data rows", async () => {
    await renderUI(
      <DataTable
        label="Test Table"
        columns={mockColumns}
        rows={mockData}
        rowKey={(row) => row.id}
        status="ready"
        empty={<div>No items</div>}
        mobile={(row) => <div data-testid={`card-${row.id}`}>{row.name}</div>}
      />
    )

    const table = container.querySelector("table")
    expect(table).not.toBeNull()

    const headers = Array.from(container.querySelectorAll("th"))
    expect(headers.map((h) => h.textContent)).toEqual(["Name", "Code"])

    const rows = Array.from(container.querySelectorAll("tbody tr"))
    expect(rows.length).toBe(2)
    expect(rows[0]?.textContent).toContain("Engineering")
    expect(rows[1]?.textContent).toContain("Human Resources")
  })

  it("renders mobile cards matching row data", async () => {
    await renderUI(
      <DataTable
        label="Test Table"
        columns={mockColumns}
        rows={mockData}
        rowKey={(row) => row.id}
        status="ready"
        empty={<div>No items</div>}
        mobile={(row) => <div data-testid={`card-${row.id}`}>{row.name}</div>}
      />
    )

    const card1 = container.querySelector('[data-testid="card-1"]')
    const card2 = container.querySelector('[data-testid="card-2"]')
    expect(card1).not.toBeNull()
    expect(card2).not.toBeNull()
    expect(card1?.textContent).toBe("Engineering")
    expect(card2?.textContent).toBe("Human Resources")
  })

  it("renders empty state when rows is empty and status is ready", async () => {
    await renderUI(
      <DataTable
        label="Test Table"
        columns={mockColumns}
        rows={[]}
        rowKey={(row) => row.id}
        status="ready"
        empty={<div data-testid="empty-state">No items found</div>}
        mobile={(row) => <div>{row.name}</div>}
      />
    )

    expect(
      container.querySelector('[data-testid="empty-state"]')?.textContent
    ).toBe("No items found")
    expect(container.querySelector("table")).toBeNull()
  })

  it("renders error state when status is error", async () => {
    await renderUI(
      <DataTable
        label="Test Table"
        columns={mockColumns}
        rows={[]}
        rowKey={(row) => row.id}
        status="error"
        empty={<div>No items</div>}
        error={<div data-testid="error-state">Failed to fetch</div>}
        mobile={(row) => <div>{row.name}</div>}
      />
    )

    expect(
      container.querySelector('[data-testid="error-state"]')?.textContent
    ).toBe("Failed to fetch")
    expect(container.querySelector("table")).toBeNull()
  })

  it("renders skeleton rows and mobile skeleton cards when status is loading", async () => {
    await renderUI(
      <DataTable
        label="Test Table"
        columns={mockColumns}
        rows={[]}
        rowKey={(row) => row.id}
        status="loading"
        skeletonRows={3}
        empty={<div>No items</div>}
        mobile={(row) => <div>{row.name}</div>}
      />
    )

    const skeletonRows = container.querySelectorAll("tbody tr")
    expect(skeletonRows.length).toBe(3)

    const mobileSkeletons = container.querySelectorAll(
      '[aria-label="Loading content"] > div'
    )
    expect(mobileSkeletons.length).toBe(3)
  })

  it("handles onRowClick callback", async () => {
    const onRowClick = vi.fn()

    await renderUI(
      <DataTable
        label="Test Table"
        columns={mockColumns}
        rows={mockData}
        rowKey={(row) => row.id}
        status="ready"
        onRowClick={onRowClick}
        empty={<div>No items</div>}
        mobile={(row) => <div>{row.name}</div>}
      />
    )

    const firstRow = container.querySelector("tbody tr")
    expect(firstRow).not.toBeNull()

    await act(async () => {
      firstRow?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    })

    expect(onRowClick).toHaveBeenCalledWith(mockData[0])
  })
})
