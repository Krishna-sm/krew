// @vitest-environment happy-dom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { Pagination } from "./pagination"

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

async function renderPagination(ui: React.ReactNode) {
  await act(async () => {
    root.render(ui)
  })
}

describe("Pagination component (Web)", () => {
  it("renders navigation container with accessible aria-label", async () => {
    await renderPagination(
      <Pagination aria-label="Department pages">
        <Pagination.Content>
          <Pagination.Item>
            <Pagination.Link page={1} isActive>
              1
            </Pagination.Link>
          </Pagination.Item>
        </Pagination.Content>
      </Pagination>
    )

    const nav = container.querySelector("nav")
    expect(nav?.getAttribute("aria-label")).toBe("Department pages")
    expect(nav?.getAttribute("role")).toBe("navigation")

    const activeBtn = container.querySelector("button")
    expect(activeBtn?.getAttribute("aria-current")).toBe("page")
    expect(activeBtn?.textContent).toBe("1")
  })

  it("renders previous and next controls", async () => {
    await renderPagination(
      <Pagination>
        <Pagination.Content>
          <Pagination.Item>
            <Pagination.Previous />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next />
          </Pagination.Item>
        </Pagination.Content>
      </Pagination>
    )

    const buttons = container.querySelectorAll("button")
    expect(buttons.length).toBe(2)
    expect(buttons[0]?.textContent).toContain("Previous")
    expect(buttons[1]?.textContent).toContain("Next")
  })

  it("supports icon-only previous and next controls with showLabel=false", async () => {
    await renderPagination(
      <Pagination>
        <Pagination.Content>
          <Pagination.Item>
            <Pagination.Previous showLabel={false} />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next showLabel={false} />
          </Pagination.Item>
        </Pagination.Content>
      </Pagination>
    )

    const buttons = container.querySelectorAll("button")
    expect(buttons[0]?.textContent).not.toContain("Previous")
    expect(buttons[0]?.getAttribute("aria-label")).toBe("Previous")
    expect(buttons[1]?.textContent).not.toContain("Next")
    expect(buttons[1]?.getAttribute("aria-label")).toBe("Next")
  })

  it("renders ellipsis with aria-hidden", async () => {
    await renderPagination(
      <Pagination>
        <Pagination.Content>
          <Pagination.Item>
            <Pagination.Ellipsis />
          </Pagination.Item>
        </Pagination.Content>
      </Pagination>
    )

    const ellipsis = container.querySelector("span")
    expect(ellipsis?.getAttribute("aria-hidden")).toBe("true")
  })

  it("renders pagination range info correctly", async () => {
    await renderPagination(
      <Pagination.Info current={2} pageSize={10} total={35} />
    )

    expect(container.textContent).toContain("Showing 11–20 of 35")
  })
})
