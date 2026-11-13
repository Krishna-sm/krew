// @vitest-environment happy-dom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Field } from "../field"
import { Typography } from "../typography"
import { Select, SelectOption, type SelectProps } from "./select"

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

async function click(element: Element | null | undefined) {
  if (!element) throw new Error("element not found to click")
  await act(async () => {
    element.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }))
    element.dispatchEvent(new MouseEvent("click", { bubbles: true }))
  })
}

const trigger = () => container.querySelector<HTMLButtonElement>("button")
const popup = () => document.querySelector<HTMLElement>('[role="listbox"]')
const options = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'))

function TestSelect(props: Partial<SelectProps>) {
  return (
    <Select placeholder="Choose department" aria-label="Department" {...props}>
      <SelectOption value="eng" label="Engineering">
        <Typography as="span" variant="body-14">
          Engineering
        </Typography>
      </SelectOption>
      <SelectOption value="design" label="Product Design">
        <Typography as="span" variant="body-14">
          Product Design
        </Typography>
      </SelectOption>
      <SelectOption value="hr" label="People & Culture" disabled>
        <Typography as="span" variant="body-14">
          People & Culture
        </Typography>
      </SelectOption>
    </Select>
  )
}

describe("Select (Web)", () => {
  it("renders trigger with placeholder when empty", async () => {
    await act(async () => {
      root.render(<TestSelect />)
    })

    const btn = trigger()
    expect(btn).not.toBeNull()
    expect(btn?.getAttribute("role")).toBe("combobox")
    expect(btn?.getAttribute("aria-expanded")).toBe("false")
    expect(btn?.textContent).toContain("Choose department")
  })

  it("renders defaultValue correctly in trigger", async () => {
    await act(async () => {
      root.render(<TestSelect defaultValue="design" />)
    })

    const btn = trigger()
    expect(btn?.textContent).toContain("design")
  })

  it("opens popup on trigger click", async () => {
    await act(async () => {
      root.render(<TestSelect />)
    })

    expect(popup()).toBeNull()
    await click(trigger())
    expect(popup()).not.toBeNull()
    expect(options().length).toBe(3)
  })

  it("selects an option on click and calls onValueChange", async () => {
    const onValueChange = vi.fn()
    await act(async () => {
      root.render(<TestSelect onValueChange={onValueChange} />)
    })

    await click(trigger())
    const opts = options()
    expect(opts.length).toBe(3)

    await click(opts[0])
    expect(onValueChange).toHaveBeenCalledWith("eng")
  })

  it("supports controlled value updates", async () => {
    await act(async () => {
      root.render(<TestSelect value="eng" />)
    })
    expect(trigger()?.textContent).toContain("eng")

    await act(async () => {
      root.render(<TestSelect value="design" />)
    })
    expect(trigger()?.textContent).toContain("design")
  })

  it("applies disabled styling and prevents opening", async () => {
    await act(async () => {
      root.render(<TestSelect disabled />)
    })

    const btn = trigger()
    expect(btn?.disabled).toBe(true)
    expect(btn?.className).toContain("cursor-not-allowed")
    expect(btn?.className).toContain("opacity-50")

    await click(btn)
    expect(popup()).toBeNull()
  })

  it("applies invalid styling when invalid prop is true", async () => {
    await act(async () => {
      root.render(<TestSelect invalid />)
    })

    const btn = trigger()
    expect(btn?.getAttribute("aria-invalid")).toBe("true")
    expect(btn?.className).toContain("border-status-rejected")
  })

  it("inherits error and description IDs from Field context", async () => {
    await act(async () => {
      root.render(
        <Field invalid id="dept-field">
          <Field.Label>Department</Field.Label>
          <TestSelect />
          <Field.Error>Department is required</Field.Error>
        </Field>
      )
    })

    const btn = trigger()
    expect(btn?.getAttribute("aria-invalid")).toBe("true")
    expect(btn?.getAttribute("aria-describedby")).toBe("dept-field-error")
  })

  it("renders custom value with renderValue prop", async () => {
    await act(async () => {
      root.render(
        <TestSelect
          defaultValue="eng"
          renderValue={(val) => (
            <span data-testid="custom-val">Custom: {val}</span>
          )}
        />
      )
    })

    const custom = container.querySelector('[data-testid="custom-val"]')
    expect(custom).not.toBeNull()
    expect(custom?.textContent).toBe("Custom: eng")
  })
})
