// @vitest-environment happy-dom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Field } from "../field"
import { Typography } from "../typography"
import { CountryPicker } from "./country-picker"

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

describe("CountryPicker (Web)", () => {
  it("renders with defaultValue IN by default with flag and name", async () => {
    await act(async () => {
      root.render(<CountryPicker />)
    })

    const btn = trigger()
    expect(btn).not.toBeNull()
    expect(btn?.getAttribute("role")).toBe("combobox")
    expect(btn?.textContent).toContain("🇮🇳")
    expect(btn?.textContent).toContain("India")
    expect(btn?.textContent).toContain("+91")
  })

  it("pins preferred countries to the top followed by alphabetical remainder", async () => {
    await act(async () => {
      root.render(<CountryPicker preferredCountries={["US", "IN"]} />)
    })

    await click(trigger())
    const opts = options()
    expect(opts.length).toBe(9)

    // First two options should be pinned preferred: US then IN
    expect(opts[0]?.textContent).toContain("United States")
    expect(opts[1]?.textContent).toContain("India")
    // Third option should be first alphabetical remainder: Australia (AU)
    expect(opts[2]?.textContent).toContain("Australia")
  })

  it("filters list when allowedCountries is specified", async () => {
    await act(async () => {
      root.render(
        <CountryPicker
          allowedCountries={["IN", "US", "CA"]}
          preferredCountries={["IN"]}
        />
      )
    })

    await click(trigger())
    const opts = options()
    expect(opts.length).toBe(3)
    expect(opts[0]?.textContent).toContain("India")
    expect(opts[1]?.textContent).toContain("Canada")
    expect(opts[2]?.textContent).toContain("United States")
  })

  it("selects a country and fires onValueChange", async () => {
    const onValueChange = vi.fn()
    await act(async () => {
      root.render(<CountryPicker onValueChange={onValueChange} />)
    })

    await click(trigger())
    const opts = options()

    const usOption = opts.find((opt) =>
      opt.textContent?.includes("United States")
    )
    expect(usOption).toBeDefined()

    await click(usOption)
    expect(onValueChange).toHaveBeenCalledWith("US")
  })

  it("supports controlled value prop", async () => {
    await act(async () => {
      root.render(<CountryPicker value="GB" />)
    })
    expect(trigger()?.textContent).toContain("🇬🇧")
    expect(trigger()?.textContent).toContain("United Kingdom")

    await act(async () => {
      root.render(<CountryPicker value="AE" />)
    })
    expect(trigger()?.textContent).toContain("🇦🇪")
    expect(trigger()?.textContent).toContain("United Arab Emirates")
  })

  it("formats trigger with dial only when formatTrigger='dial'", async () => {
    await act(async () => {
      root.render(<CountryPicker defaultValue="IN" formatTrigger="dial" />)
    })

    const btn = trigger()
    expect(btn?.textContent).toContain("🇮🇳")
    expect(btn?.textContent).toContain("+91")
    expect(btn?.textContent).not.toContain("India")
  })

  it("formats trigger with name only when formatTrigger='name'", async () => {
    await act(async () => {
      root.render(<CountryPicker defaultValue="IN" formatTrigger="name" />)
    })

    const btn = trigger()
    expect(btn?.textContent).toContain("🇮🇳")
    expect(btn?.textContent).toContain("India")
    expect(btn?.textContent).not.toContain("+91")
  })

  it("supports custom renderTrigger function", async () => {
    await act(async () => {
      root.render(
        <CountryPicker
          defaultValue="SG"
          renderTrigger={(country) => (
            <Typography
              as="span"
              variant="body-14"
              data-testid="custom-country"
            >
              {country.code}: {country.dial}
            </Typography>
          )}
        />
      )
    })

    const custom = container.querySelector('[data-testid="custom-country"]')
    expect(custom).not.toBeNull()
    expect(custom?.textContent).toBe("SG: +65")
  })

  it("applies disabled styling and blocks interaction", async () => {
    await act(async () => {
      root.render(<CountryPicker disabled />)
    })

    const btn = trigger()
    expect(btn?.disabled).toBe(true)
    expect(btn?.className).toContain("cursor-not-allowed")

    await click(btn)
    expect(popup()).toBeNull()
  })

  it("integrates with Field context", async () => {
    await act(async () => {
      root.render(
        <Field invalid id="phone-country-field">
          <Field.Label>Country</Field.Label>
          <CountryPicker />
          <Field.Error>Please select a valid country</Field.Error>
        </Field>
      )
    })

    const btn = trigger()
    expect(btn?.getAttribute("aria-invalid")).toBe("true")
    expect(btn?.getAttribute("aria-describedby")).toBe(
      "phone-country-field-error"
    )
  })
})
