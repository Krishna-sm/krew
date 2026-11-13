// @vitest-environment happy-dom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { Table } from "./table"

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

async function renderTable(ui: React.ReactNode) {
  await act(async () => {
    root.render(ui)
  })
}

describe("Table component (Web)", () => {
  it("renders table with header, rows, and cells", async () => {
    await renderTable(
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.Head>Name</Table.Head>
            <Table.Head align="right">Members</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>Programming</Table.Cell>
            <Table.Cell align="right">14</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    )

    const table = container.querySelector("table")
    expect(table).not.toBeNull()

    const headers = container.querySelectorAll("th")
    expect(headers.length).toBe(2)
    expect(headers[0]?.textContent).toBe("Name")
    expect(headers[1]?.textContent).toBe("Members")
    expect(headers[1]?.className).toContain("text-right")

    const cells = container.querySelectorAll("td")
    expect(cells.length).toBe(2)
    expect(cells[0]?.textContent).toBe("Programming")
    expect(cells[1]?.textContent).toBe("14")
    expect(cells[1]?.className).toContain("text-right")
  })

  it("renders empty state correctly with colSpan", async () => {
    await renderTable(
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.Head>Name</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Empty colSpan={4}>No departments found</Table.Empty>
        </Table.Body>
      </Table>
    )

    const emptyCell = container.querySelector("td")
    expect(emptyCell?.getAttribute("colspan")).toBe("4")
    expect(emptyCell?.textContent).toBe("No departments found")
  })

  it("applies compact density styles when density='compact'", async () => {
    await renderTable(
      <Table density="compact">
        <Table.Body>
          <Table.Row>
            <Table.Cell>Item</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    )

    const cell = container.querySelector("td")
    expect(cell?.className).toContain("py-2")
    expect(cell?.className).toContain("text-caption-12")
  })

  it("marks row as selected with data-selected attribute", async () => {
    await renderTable(
      <Table>
        <Table.Body>
          <Table.Row selected>
            <Table.Cell>Selected row</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    )

    const row = container.querySelector("tr")
    expect(row?.getAttribute("data-selected")).toBe("true")
  })
})
