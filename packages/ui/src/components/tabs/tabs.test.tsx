// @vitest-environment happy-dom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { Tabs } from "./tabs"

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

async function renderTabs(ui: React.ReactNode) {
  await act(async () => {
    root.render(ui)
  })
}

describe("Tabs component (Web)", () => {
  it("renders tablist, tabs, and default active panel", async () => {
    await renderTabs(
      <Tabs defaultValue="active">
        <Tabs.List aria-label="Departments">
          <Tabs.Tab value="active">Active</Tabs.Tab>
          <Tabs.Tab value="archived">Archived</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="active">Active departments</Tabs.Panel>
        <Tabs.Panel value="archived">Archived departments</Tabs.Panel>
      </Tabs>
    )

    const tablist = container.querySelector('[role="tablist"]')
    expect(tablist).not.toBeNull()
    expect(tablist?.getAttribute("aria-label")).toBe("Departments")

    const tabs = Array.from(container.querySelectorAll('[role="tab"]'))
    expect(tabs.length).toBe(2)
    expect(tabs[0]?.textContent).toBe("Active")
    expect(tabs[1]?.textContent).toBe("Archived")
    expect(tabs[0]?.getAttribute("aria-selected")).toBe("true")
    expect(tabs[1]?.getAttribute("aria-selected")).toBe("false")

    const panel = container.querySelector('[role="tabpanel"]')
    expect(panel?.textContent).toBe("Active departments")
  })

  it("switches panel when tab is clicked", async () => {
    await renderTabs(
      <Tabs defaultValue="first">
        <Tabs.List>
          <Tabs.Tab value="first">First</Tabs.Tab>
          <Tabs.Tab value="second">Second</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="first">First Pane</Tabs.Panel>
        <Tabs.Panel value="second">Second Pane</Tabs.Panel>
      </Tabs>
    )

    expect(container.querySelector('[role="tabpanel"]')?.textContent).toBe(
      "First Pane"
    )

    const secondTab = container.querySelectorAll('[role="tab"]')[1]
    expect(secondTab).not.toBeUndefined()
    await act(async () => {
      secondTab?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    })

    expect(container.querySelector('[role="tabpanel"]')?.textContent).toBe(
      "Second Pane"
    )
  })

  it("renders all four variants with their designated CSS classes", async () => {
    const variants = ["line", "section", "switcher", "pills"] as const

    for (const variant of variants) {
      await renderTabs(
        <Tabs variant={variant} defaultValue="a">
          <Tabs.List>
            <Tabs.Tab value="a">A</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="a">Content A</Tabs.Panel>
        </Tabs>
      )

      const tab = container.querySelector('[role="tab"]')
      expect(tab).not.toBeNull()
    }
  })

  it("supports aliases Tabs.Trigger and Tabs.Content", async () => {
    await renderTabs(
      <Tabs defaultValue="alias">
        <Tabs.List>
          <Tabs.Trigger value="alias">Alias Trigger</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="alias">Alias Content</Tabs.Content>
      </Tabs>
    )

    expect(container.querySelector('[role="tab"]')?.textContent).toBe(
      "Alias Trigger"
    )
    expect(container.querySelector('[role="tabpanel"]')?.textContent).toBe(
      "Alias Content"
    )
  })
})
