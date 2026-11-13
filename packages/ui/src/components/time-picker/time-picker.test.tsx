// @vitest-environment happy-dom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Field } from "../field"
import { TimePicker, type TimePickerProps } from "./time-picker"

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

async function render(props: TimePickerProps = {}) {
  await act(async () =>
    root.render(<TimePicker aria-label="Shift start" {...props} />)
  )
}

const trigger = () => container.querySelector<HTMLButtonElement>("button")
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
const column = (name: string) =>
  document.querySelector<HTMLElement>(
    `[role="spinbutton"][aria-label="${name}"]`
  )
const valueText = (name: string) => column(name)?.getAttribute("aria-valuetext")
const draft = () =>
  ["Hour", "Minute", "AM/PM"].map((name) => valueText(name)).join(", ")
const row = (name: string, option: string) =>
  column(name)?.querySelector<HTMLElement>(`[data-option="${option}"]`)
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

async function escape() {
  await act(async () => {
    ;(document.activeElement ?? document.body).dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    )
  })
}

let typedAt = 0
async function press(name: string, ...keys: string[]) {
  const target = column(name)
  if (!target) throw new Error(`no ${name} column`)
  for (const key of keys) {
    typedAt += 100
    const event = new KeyboardEvent("keydown", { key, bubbles: true })
    Object.defineProperty(event, "timeStamp", { value: typedAt })
    await act(async () => {
      target.dispatchEvent(event)
    })
  }
}

async function wheel(name: string, deltaY: number) {
  await act(async () => {
    column(name)?.dispatchEvent(
      new WheelEvent("wheel", { deltaY, bubbles: true, cancelable: true })
    )
  })
}

async function open(props: TimePickerProps = {}) {
  await render(props)
  await click(trigger())
}

describe("TimePicker (Web)", () => {
  it("shows the placeholder and a clock icon, and opens a dialog titled Time at 09:00 AM", async () => {
    await open()
    expect(trigger()?.textContent).toContain("Select a time")
    expect(trigger()?.querySelector("svg")).not.toBeNull()
    expect(trigger()?.getAttribute("aria-haspopup")).toBe("dialog")
    expect(dialog()?.getAttribute("aria-label")).toBe("Time")
    expect(draft()).toBe("9 hours, 0 minutes, AM")
  })

  it("shows the value as 12-hour time and opens the wheels on it", async () => {
    await open({ defaultValue: "21:45", title: "Shift ends" })
    expect(trigger()?.textContent).toContain("09:45 PM")
    expect(dialog()?.getAttribute("aria-label")).toBe("Shift ends")
    expect(draft()).toBe("9 hours, 45 minutes, PM")
  })

  it("groups three labelled spinbuttons with values and ranges", async () => {
    await open({ defaultValue: "14:05" })
    const group = document.querySelector('[role="group"]')
    expect(group?.getAttribute("aria-label")).toBe("Time")
    expect(group?.querySelectorAll('[role="spinbutton"]')).toHaveLength(3)

    expect(column("Hour")?.getAttribute("aria-valuenow")).toBe("2")
    expect(column("Hour")?.getAttribute("aria-valuemin")).toBe("1")
    expect(column("Hour")?.getAttribute("aria-valuemax")).toBe("12")
    expect(column("Minute")?.getAttribute("aria-valuenow")).toBe("5")
    expect(column("Minute")?.getAttribute("aria-valuemax")).toBe("59")
    expect(column("AM/PM")?.getAttribute("aria-valuenow")).toBe("1")
    expect(valueText("Hour")).toBe("2 hours")
    expect(column("Hour")?.tabIndex).toBe(0)
  })

  it("maps midnight and noon to 12 AM and 12 PM", async () => {
    await open({ defaultValue: "00:00" })
    expect(trigger()?.textContent).toContain("12:00 AM")
    expect(draft()).toBe("12 hours, 0 minutes, AM")

    const onValueChange = vi.fn()
    await act(async () => root.unmount())
    root = createRoot(container)
    await open({ defaultValue: "13:00", onValueChange })
    await press("Hour", "ArrowDown")
    await click(buttonNamed("Save"))
    expect(onValueChange).toHaveBeenCalledWith("12:00")
    expect(trigger()?.textContent).toContain("12:00 PM")
  })

  it("loops hour and minute but not AM/PM", async () => {
    await open({ defaultValue: "11:59" })
    await press("Minute", "ArrowUp")
    expect(valueText("Minute")).toBe("0 minutes")
    expect(valueText("Hour")).toBe("11 hours")
    await press("Minute", "ArrowDown")
    expect(valueText("Minute")).toBe("59 minutes")

    await press("Hour", "ArrowUp")
    expect(valueText("Hour")).toBe("12 hours")
    await press("Hour", "ArrowUp")
    expect(valueText("Hour")).toBe("1 hour")

    await press("AM/PM", "ArrowDown")
    expect(valueText("AM/PM")).toBe("AM")
    await press("AM/PM", "ArrowUp", "ArrowUp")
    expect(valueText("AM/PM")).toBe("PM")
  })

  it("jumps with PageUp, PageDown, Home and End", async () => {
    await open({ defaultValue: "09:30" })
    await press("Hour", "PageUp")
    expect(valueText("Hour")).toBe("12 hours")
    await press("Hour", "PageDown", "PageDown")
    expect(valueText("Hour")).toBe("6 hours")
    await press("Minute", "PageDown")
    expect(valueText("Minute")).toBe("20 minutes")
    await press("Minute", "End")
    expect(valueText("Minute")).toBe("59 minutes")
    await press("Minute", "Home")
    expect(valueText("Minute")).toBe("0 minutes")
  })

  it("sets a column from typed digits and letters", async () => {
    await open({ defaultValue: "09:00" })
    await press("Hour", "1", "1")
    expect(valueText("Hour")).toBe("11 hours")
    await press("Hour", "1", "4")
    expect(valueText("Hour")).toBe("4 hours")
    await press("Minute", "4", "5")
    expect(valueText("Minute")).toBe("45 minutes")
    await press("AM/PM", "p")
    expect(valueText("AM/PM")).toBe("PM")

    typedAt += 5000
    await press("Hour", "7")
    expect(valueText("Hour")).toBe("7 hours")
  })

  it("steps the minute column by minuteStep and snaps typed minutes", async () => {
    await open({ defaultValue: "09:07", minuteStep: 15 })
    expect(valueText("Minute")).toBe("0 minutes")
    expect(column("Minute")?.getAttribute("aria-valuemax")).toBe("45")
    await press("Minute", "ArrowDown")
    expect(valueText("Minute")).toBe("45 minutes")
    await press("Minute", "ArrowUp", "ArrowUp")
    expect(valueText("Minute")).toBe("15 minutes")
    typedAt += 5000
    await press("Minute", "3", "7")
    expect(valueText("Minute")).toBe("30 minutes")
  })

  it("rejects a minuteStep that does not divide 60", () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() =>
      act(() => root.render(<TimePicker minuteStep={7} aria-label="Time" />))
    ).toThrow("minuteStep 7 must be a whole number that divides 60")
  })

  it("scrolls one row per wheel notch and ignores small deltas", async () => {
    await open({ defaultValue: "09:30" })
    await wheel("Minute", 40)
    expect(valueText("Minute")).toBe("31 minutes")
    await wheel("Minute", 20)
    expect(valueText("Minute")).toBe("31 minutes")
    await wheel("Minute", 20)
    expect(valueText("Minute")).toBe("32 minutes")
    await wheel("Hour", -120)
    expect(valueText("Hour")).toBe("6 hours")
  })

  it("centers a tapped row", async () => {
    await open({ defaultValue: "09:30" })
    await click(row("Hour", "11"))
    expect(valueText("Hour")).toBe("11 hours")
    await click(row("AM/PM", "PM"))
    expect(valueText("AM/PM")).toBe("PM")
  })

  it("keeps the wheels inside min and max and mutes times outside", async () => {
    await open({ defaultValue: "10:00", min: "09:00", max: "18:00" })
    await press("Hour", "ArrowDown")
    expect(valueText("Hour")).toBe("9 hours")
    await press("Hour", "ArrowDown")
    expect(valueText("Hour")).toBe("9 hours")
    expect(row("Hour", "08")?.getAttribute("aria-disabled")).toBe("true")
    await click(row("Hour", "08"))
    expect(valueText("Hour")).toBe("9 hours")

    await press("AM/PM", "ArrowUp")
    expect(draft()).toBe("6 hours, 0 minutes, PM")
    expect(row("AM/PM", "AM")?.getAttribute("aria-disabled")).toBeNull()
    await press("Hour", "ArrowUp")
    await press("Minute", "ArrowUp")
    expect(draft()).toBe("6 hours, 0 minutes, PM")
    expect(row("Minute", "01")?.getAttribute("aria-disabled")).toBe("true")
  })

  it("starts an out-of-window value at the nearest edge", async () => {
    await open({ defaultValue: "07:10", min: "09:10", minuteStep: 15 })
    expect(draft()).toBe("9 hours, 15 minutes, AM")
  })

  it("commits only on Save and discards when closed", async () => {
    const onValueChange = vi.fn()
    await open({ defaultValue: "09:00", onValueChange })
    await press("Minute", "3", "0")
    await escape()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(trigger()?.textContent).toContain("09:00 AM")

    await click(trigger())
    expect(draft()).toBe("9 hours, 0 minutes, AM")
    await press("Minute", "3", "0")
    await press("AM/PM", "p")
    await click(buttonNamed("Save"))
    expect(onValueChange).toHaveBeenCalledWith("21:30")
    expect(dialog()).toBeNull()
    expect(trigger()?.textContent).toContain("09:30 PM")
  })

  it("reads the label and value from a Field, and reports invalid and disabled", async () => {
    await act(async () =>
      root.render(
        <Field invalid>
          <Field.Label>Shift start</Field.Label>
          <TimePicker defaultValue="09:30" />
          <Field.Error>Pick a time after 09:00</Field.Error>
        </Field>
      )
    )
    const button = trigger()
    const [labelId, valueId] =
      button?.getAttribute("aria-labelledby")?.split(" ") ?? []
    expect(document.getElementById(labelId ?? "")?.textContent).toContain(
      "Shift start"
    )
    expect(document.getElementById(valueId ?? "")?.textContent).toBe("09:30 AM")
    expect(button?.getAttribute("aria-invalid")).toBe("true")
    expect(
      document.getElementById(button?.getAttribute("aria-describedby") ?? "")
        ?.textContent
    ).toContain("Pick a time after 09:00")

    await act(async () => root.unmount())
    root = createRoot(container)
    await render({ disabled: true })
    expect(trigger()?.disabled).toBe(true)
  })

  it("throws a clear error for a value that is not HH:mm", () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() =>
      act(() => root.render(<TimePicker value="9:30 am" aria-label="Time" />))
    ).toThrow('TimePicker: value "9:30 am" is not a 24-hour HH:mm time')
  })

  it("throws when min is after max", () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() =>
      act(() =>
        root.render(<TimePicker min="18:00" max="09:00" aria-label="Time" />)
      )
    ).toThrow("TimePicker: min 18:00 is after max 09:00")
  })
})
