// @vitest-environment happy-dom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Search } from "./search"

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

async function render(ui: React.ReactNode) {
  await act(async () => {
    root.render(ui)
  })
}

function input() {
  const el = container.querySelector("input")
  if (!el) throw new Error("Search rendered no input")
  return el
}

function clearButton() {
  return container.querySelector("button")
}

describe("Search (Web)", () => {
  it("renders a pill search landmark with a search input and passes input props through", async () => {
    await render(
      <Search
        value=""
        onChange={() => {}}
        onClear={() => {}}
        placeholder="Search departments"
        name="q"
        data-testid="department-search"
      />
    )

    const landmark = container.querySelector('[role="search"]')
    expect(landmark?.className).toContain("rounded-chip")
    expect(landmark?.className).toContain("h-12")
    expect(input().type).toBe("search")
    expect(input().placeholder).toBe("Search departments")
    expect(input().name).toBe("q")
    expect(input().dataset.testid).toBe("department-search")
    expect(container.querySelector(".lucide-search")).not.toBeNull()
  })

  it("shows the clear button only when there is a value", async () => {
    await render(<Search value="" onChange={() => {}} onClear={() => {}} />)
    expect(clearButton()).toBeNull()

    await render(<Search value="ops" onChange={() => {}} onClear={() => {}} />)
    expect(clearButton()?.getAttribute("aria-label")).toBe("Clear search")
  })

  it("calls onClear from the clear button with the given label", async () => {
    const onClear = vi.fn()
    await render(
      <Search
        value="ops"
        onChange={() => {}}
        onClear={onClear}
        clearLabel="Clear"
      />
    )

    expect(clearButton()?.getAttribute("aria-label")).toBe("Clear")
    await act(async () => clearButton()?.click())
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it("clears on Escape only when there is a value", async () => {
    const onClear = vi.fn()
    await render(<Search value="" onChange={() => {}} onClear={onClear} />)
    await act(async () => {
      input().dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
      )
    })
    expect(onClear).not.toHaveBeenCalled()

    await render(<Search value="ops" onChange={() => {}} onClear={onClear} />)
    await act(async () => {
      input().dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
      )
    })
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it("calls onChange with the typed value", async () => {
    const onChange = vi.fn()
    await render(<Search value="" onChange={onChange} onClear={() => {}} />)

    await act(async () => {
      const el = input()
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value"
      )?.set
      setValue?.call(el, "eng")
      el.dispatchEvent(new Event("input", { bubbles: true }))
    })

    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it("hides the clear button and disables the input when disabled", async () => {
    await render(
      <Search value="ops" onChange={() => {}} onClear={() => {}} disabled />
    )

    expect(input().disabled).toBe(true)
    expect(clearButton()).toBeNull()
  })
})
