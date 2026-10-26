// @vitest-environment happy-dom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { DatePicker, type DatePickerProps } from "./date-picker"
import { Field } from "./field"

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

async function render(props: DatePickerProps = {}) {
  await act(async () =>
    root.render(
      <DatePicker today="2024-12-07" aria-label="Leave date" {...props} />
    )
  )
}

const trigger = () => container.querySelector<HTMLButtonElement>("button")
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
const cell = (iso: string) =>
  document.querySelector<HTMLElement>(`[role="gridcell"][data-date="${iso}"]`)
const buttonNamed = (name: string) =>
  [
    ...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button'),
  ].find(
    (b) => (b.getAttribute("aria-label") ?? b.textContent?.trim()) === name
  )

async function click(element: Element | null | undefined) {
  if (!element) throw new Error("nothing to click")
  await act(async () => {
    element.dispatchEvent(new MouseEvent("click", { bubbles: true }))
  })
}

async function press(key: string) {
  await act(async () => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true })
    )
  })
}

const monthLabel = () =>
  document.querySelector('[role="grid"]')?.getAttribute("aria-label")

describe("DatePicker (Web)", () => {
  it("shows the placeholder, a calendar icon, and opens a dialog titled Date", async () => {
    await render()
    expect(trigger()?.textContent).toContain("Select a date")
    expect(trigger()?.querySelector("svg")).not.toBeNull()
    expect(trigger()?.getAttribute("aria-haspopup")).toBe("dialog")

    await click(trigger())
    expect(dialog()?.textContent).toContain("Date")
    expect(monthLabel()).toBe("December 2024")
  })

  it("shows the value and opens on its month", async () => {
    await render({ defaultValue: "2025-03-14" })
    expect(trigger()?.textContent).toContain("14 Mar 2025")
    await click(trigger())
    expect(monthLabel()).toBe("March 2025")
    expect(cell("2025-03-14")?.getAttribute("aria-selected")).toBe("true")
  })

  it("lays out 6 weeks with Monday first, and Sunday first when asked", async () => {
    await render()
    await click(trigger())
    const headers = () =>
      [...document.querySelectorAll('[role="columnheader"]')]
        .map((h) => h.textContent)
        .join("")
    expect(document.querySelectorAll('[role="row"]')).toHaveLength(7)
    expect(headers()).toBe("MTWTFSS")

    await act(async () => root.unmount())
    root = createRoot(container)
    await render({ weekStartsOn: 0 })
    await click(trigger())
    expect(headers()).toBe("SMTWTFS")
  })

  it("names each day with its full date and state", async () => {
    await render({
      defaultValue: "2024-12-07",
      isDateDisabled: (d) => d === "2024-12-08",
    })
    await click(trigger())
    expect(cell("2024-12-07")?.getAttribute("aria-label")).toBe(
      "Saturday, 7 December 2024, today, selected"
    )
    expect(cell("2024-12-08")?.getAttribute("aria-label")).toBe(
      "Sunday, 8 December 2024, unavailable"
    )
    expect(cell("2024-12-08")?.getAttribute("aria-disabled")).toBe("true")
  })

  it("commits the picked day only on Save", async () => {
    const onValueChange = vi.fn()
    await render({ onValueChange })
    await click(trigger())
    expect(buttonNamed("Save")?.disabled).toBe(true)

    await click(cell("2024-12-19"))
    expect(onValueChange).not.toHaveBeenCalled()
    await click(buttonNamed("Save"))

    expect(onValueChange).toHaveBeenCalledWith("2024-12-19")
    expect(dialog()).toBeNull()
    expect(trigger()?.textContent).toContain("19 Dec 2024")
  })

  it("discards the change when closed", async () => {
    const onValueChange = vi.fn()
    await render({ defaultValue: "2024-12-02", onValueChange })
    await click(trigger())
    await click(cell("2024-12-19"))
    await click(document.querySelector('[role="dialog"] [aria-label="Close"]'))

    expect(onValueChange).not.toHaveBeenCalled()
    expect(trigger()?.textContent).toContain("2 Dec 2024")
    await click(trigger())
    expect(cell("2024-12-02")?.getAttribute("aria-selected")).toBe("true")
    expect(cell("2024-12-19")?.getAttribute("aria-selected")).toBe("false")
  })

  it("ignores a disabled day", async () => {
    await render({ isDateDisabled: (d) => d === "2024-12-19" })
    await click(trigger())
    await click(cell("2024-12-19"))
    expect(cell("2024-12-19")?.getAttribute("aria-selected")).toBe("false")
  })

  it("moves to another month when a day outside the month is picked", async () => {
    await render()
    await click(trigger())
    await click(cell("2025-01-02"))
    expect(monthLabel()).toBe("January 2025")
    expect(cell("2025-01-02")?.getAttribute("aria-selected")).toBe("true")
  })

  it("pages months with the arrows and stops at min and max", async () => {
    await render({ min: "2024-11-10", max: "2025-01-20" })
    await click(trigger())
    await click(buttonNamed("Previous month"))
    expect(monthLabel()).toBe("November 2024")
    expect(buttonNamed("Previous month")?.disabled).toBe(true)
    expect(cell("2024-11-09")?.getAttribute("aria-disabled")).toBe("true")

    await click(buttonNamed("Next month"))
    await click(buttonNamed("Next month"))
    expect(monthLabel()).toBe("January 2025")
    expect(buttonNamed("Next month")?.disabled).toBe(true)
  })

  it("moves focus with the keyboard and selects with Enter", async () => {
    await render()
    await click(trigger())
    const focused = document.querySelector<HTMLElement>(
      '[role="gridcell"][tabindex="0"]'
    )
    expect(focused?.dataset.date).toBe("2024-12-07")
    await act(async () => focused?.focus())

    await press("ArrowRight")
    expect(document.activeElement?.getAttribute("data-date")).toBe("2024-12-08")
    await press("ArrowDown")
    expect(document.activeElement?.getAttribute("data-date")).toBe("2024-12-15")
    await press("Home")
    expect(document.activeElement?.getAttribute("data-date")).toBe("2024-12-09")
    await press("End")
    expect(document.activeElement?.getAttribute("data-date")).toBe("2024-12-15")
    await press("PageDown")
    expect(monthLabel()).toBe("January 2025")
    expect(document.activeElement?.getAttribute("data-date")).toBe("2025-01-15")
    await press("PageUp")
    await press("Enter")
    expect(cell("2024-12-15")?.getAttribute("aria-selected")).toBe("true")
  })

  it("swipes to the next or previous month on touch", async () => {
    await render()
    await click(trigger())
    const grid = document.querySelector('[role="grid"]')
    const swipe = async (from: number, to: number) =>
      act(async () => {
        grid?.dispatchEvent(
          new PointerEvent("pointerdown", {
            bubbles: true,
            clientX: from,
            pointerType: "touch",
          })
        )
        grid?.dispatchEvent(
          new PointerEvent("pointerup", {
            bubbles: true,
            clientX: to,
            pointerType: "touch",
          })
        )
      })

    await swipe(300, 100)
    expect(monthLabel()).toBe("January 2025")
    await swipe(100, 300)
    await swipe(100, 300)
    expect(monthLabel()).toBe("November 2024")
    await swipe(100, 120)
    expect(monthLabel()).toBe("November 2024")
  })

  it("picks a month from the month view", async () => {
    await render({ min: "2024-03-01" })
    await click(trigger())
    await click(buttonNamed("December, choose month"))
    expect(buttonNamed("February")?.disabled).toBe(true)
    expect(buttonNamed("December")?.getAttribute("aria-pressed")).toBe("true")
    await click(buttonNamed("April"))
    expect(monthLabel()).toBe("April 2024")
  })

  it("picks a year from a block of x−10 to x+10, then a month", async () => {
    await render({ max: "2030-06-30" })
    await click(trigger())
    await click(buttonNamed("2024, choose year"))
    expect(dialog()?.textContent).toContain("2014 – 2034")
    expect(buttonNamed("2031")?.disabled).toBe(true)
    expect(buttonNamed("Next years")?.disabled).toBe(true)

    await click(buttonNamed("Previous years"))
    expect(dialog()?.textContent).toContain("1993 – 2013")
    await click(buttonNamed("2010"))
    await click(buttonNamed("May"))
    expect(monthLabel()).toBe("May 2010")
  })

  it("reads the label and value from a Field, and reports invalid and disabled", async () => {
    await act(async () =>
      root.render(
        <Field invalid>
          <Field.Label>Leave date</Field.Label>
          <DatePicker defaultValue="2024-12-07" />
          <Field.Error>Pick a date after today</Field.Error>
        </Field>
      )
    )
    const button = trigger()
    const [labelId, valueId] =
      button?.getAttribute("aria-labelledby")?.split(" ") ?? []
    expect(document.getElementById(labelId ?? "")?.textContent).toContain(
      "Leave date"
    )
    expect(document.getElementById(valueId ?? "")?.textContent).toBe(
      "7 Dec 2024"
    )
    expect(button?.getAttribute("aria-invalid")).toBe("true")
    expect(
      document.getElementById(button?.getAttribute("aria-describedby") ?? "")
        ?.textContent
    ).toContain("Pick a date after today")

    await act(async () => root.unmount())
    root = createRoot(container)
    await render({ disabled: true })
    expect(trigger()?.disabled).toBe(true)
  })

  it("throws a clear error for a value that is not YYYY-MM-DD", () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() =>
      act(() =>
        root.render(<DatePicker value="07/12/2024" aria-label="Date" />)
      )
    ).toThrow('[DatePicker] value "07/12/2024" is not a YYYY-MM-DD date')
  })
})
