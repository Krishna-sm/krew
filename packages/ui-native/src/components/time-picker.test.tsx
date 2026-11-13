import type { ClockTime } from "@krew/ui-shared/time"
import * as React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import type {
  MockRaceGesture,
  PanEvent,
} from "../__mocks__/react-native-gesture-handler"
import { reducedMotion } from "../__mocks__/react-native-reanimated"
import { TIME_PICKER_ROW_HEIGHT } from "../internal/time-picker"
import { TimePicker, type TimePickerProps } from "./time-picker"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

type Setter = ReturnType<typeof vi.fn>

function withHooks(overrides: { open?: boolean; draft?: ClockTime } = {}) {
  const setters: Setter[] = []
  const values = [overrides.open, undefined, overrides.draft]
  let call = 0
  if (internals) {
    internals.H = {
      useState: (init: unknown) => {
        const override = values[call++]
        const setter = vi.fn()
        setters.push(setter)
        const value =
          override !== undefined
            ? override
            : typeof init === "function"
              ? init()
              : init
        return [value, setter]
      },
      useContext: () => null,
      useEffect: (effect: () => void) => effect(),
    }
  }
  return {
    setOpen: () => setters[0],
    setUncontrolled: () => setters[1],
    setDraft: () => setters[2],
  }
}

afterEach(() => {
  if (internals) internals.H = null
  reducedMotion.enabled = false
})

type Node = React.ReactElement<Record<string, unknown>>
type Render = (props: Record<string, unknown>) => Node

function findAll(node: React.ReactNode, match: (n: Node) => boolean): Node[] {
  if (!React.isValidElement(node)) return []
  const element = node as Node
  const found = match(element) ? [element] : []
  const nested = React.Children.toArray(
    element.props.children as React.ReactNode
  ).flatMap((child) => findAll(child, match))
  return [...found, ...nested]
}

const byTestID = (node: React.ReactNode, testID: string) =>
  findAll(node, (n) => n.props.testID === testID)[0]

const byName = (node: React.ReactNode, name: string) =>
  findAll(
    node,
    (n) =>
      typeof n.type === "function" &&
      (n.type as { name?: string }).name === name
  )[0]

const render = (node: Node | undefined): Node => {
  if (!node) throw new Error("nothing to render")
  return (node.type as Render)(node.props)
}

function renderPicker(
  props: TimePickerProps = {},
  overrides: { open?: boolean; draft?: ClockTime } = {}
) {
  const hooks = withHooks(overrides)
  const tree = TimePicker(props)
  return { tree, ...hooks }
}

const at = (hours: number, minutes: number): ClockTime => ({ hours, minutes })

function nextDraft(setDraft: () => Setter | undefined, from: ClockTime) {
  const updater = setDraft()?.mock.calls.at(-1)?.[0] as (
    current: ClockTime
  ) => ClockTime
  return updater(from)
}

function renderWheels(
  draft: ClockTime,
  props: TimePickerProps = {}
): { wheels: Node; setDraft: () => Setter | undefined } {
  const { tree, setDraft } = renderPicker(props, { draft })
  return { wheels: render(byName(tree, "TimeWheels")), setDraft }
}

function renderWheel(wheels: Node, testID: string) {
  const onSelect = vi.fn()
  const element = byTestID(wheels, testID) as Node
  const detector = render({
    ...element,
    props: { ...element.props, onSelect },
  } as Node)
  const column = detector.props.children as Node
  const [pan, tap] = (detector.props.gesture as MockRaceGesture).gestures
  const row = findAll(column, (n) => n.props.offset !== undefined)[0]
  const offset = row?.props.offset as { value: number }
  const labels = findAll(
    column,
    (n) => n.props.offset !== undefined && n.props.top !== 0
  ).map((r) => (r.props.children as Node).props)
  return { column, pan, tap, offset, labels, onSelect }
}

const drag = (
  pan: { onStartHandler?: () => void } & {
    onUpdateHandler?: (event: PanEvent) => void
    onEndHandler?: (event: PanEvent) => void
  },
  rows: number,
  velocityY = 0
) => {
  pan.onStartHandler?.()
  pan.onUpdateHandler?.({ translationY: -rows * TIME_PICKER_ROW_HEIGHT })
  pan.onEndHandler?.({ velocityY })
}

const act = (column: Node, actionName: string) =>
  (
    column.props.onAccessibilityAction as (event: {
      nativeEvent: { actionName: string }
    }) => void
  )({ nativeEvent: { actionName } })

describe("TimePicker (Native)", () => {
  it("is a 48pt field with a clock icon and the placeholder", () => {
    const { tree } = renderPicker()
    const trigger = byTestID(tree, "time-picker")

    expect(trigger?.props.className).toContain("h-12")
    expect(trigger?.props.className).toContain("rounded-button")
    expect(findAll(trigger, (n) => n.props.name === "Clock")).toHaveLength(1)
    expect(trigger?.props.accessibilityRole).toBe("button")
    expect(trigger?.props.accessibilityLabel).toBe("Select a time")
  })

  it("shows the value in 12-hour time and adds it to the field label", () => {
    const { tree } = renderPicker({
      defaultValue: "14:05",
      accessibilityLabel: "Shift start",
    })
    expect(byTestID(tree, "time-picker")?.props.accessibilityLabel).toBe(
      "Shift start, 02:05 PM"
    )
  })

  it("plugs into Field like an input group", () => {
    expect(
      (TimePicker as unknown as { __inputPrimitive: string }).__inputPrimitive
    ).toBe("group")
  })

  it("shows invalid and disabled states", () => {
    const invalid = byTestID(
      renderPicker({ invalid: true }).tree,
      "time-picker"
    )
    expect(invalid?.props.className).toContain("border-status-rejected")

    const disabled = byTestID(
      renderPicker({ disabled: true }).tree,
      "time-picker"
    )
    expect(disabled?.props.disabled).toBe(true)
    expect(disabled?.props.accessibilityState).toEqual({
      disabled: true,
      expanded: false,
    })
  })

  it("starts the wheels at the value, snapped to the step, and opens the sheet", () => {
    const { tree, setOpen, setDraft } = renderPicker({
      defaultValue: "14:07",
      minuteStep: 5,
    })
    ;(byTestID(tree, "time-picker")?.props.onPress as () => void)()

    expect(setDraft()).toHaveBeenCalledWith(at(14, 5))
    expect(setOpen()).toHaveBeenCalledWith(true)
  })

  it("starts an empty picker at 09:00, inside min and max", () => {
    const empty = renderPicker()
    ;(byTestID(empty.tree, "time-picker")?.props.onPress as () => void)()
    expect(empty.setDraft()).toHaveBeenCalledWith(at(9, 0))

    const late = renderPicker({ min: "13:00", max: "18:00" })
    ;(byTestID(late.tree, "time-picker")?.props.onPress as () => void)()
    expect(late.setDraft()).toHaveBeenCalledWith(at(13, 0))
  })

  it("titles the sheet Time, or the title prop", () => {
    expect(
      findAll(renderPicker().tree, (n) => n.props.children === "Time")
    ).not.toHaveLength(0)
    expect(
      findAll(
        renderPicker({ title: "Shift start" }).tree,
        (n) => n.props.children === "Shift start"
      )
    ).not.toHaveLength(0)
  })

  it("commits the draft as 24-hour HH:mm only on Save", () => {
    const onValueChange = vi.fn()
    const { tree, setOpen, setUncontrolled } = renderPicker(
      { onValueChange },
      { open: true, draft: at(0, 0) }
    )
    ;(byTestID(tree, "time-picker-save")?.props.onPress as () => void)()

    expect(onValueChange).toHaveBeenCalledWith("00:00")
    expect(setUncontrolled()).toHaveBeenCalledWith("00:00")
    expect(setOpen()).toHaveBeenCalledWith(false)
  })

  it("leaves a controlled value to the parent on Save", () => {
    const { tree, setUncontrolled } = renderPicker(
      { value: "12:00", onValueChange: vi.fn() },
      { open: true, draft: at(12, 30) }
    )
    ;(byTestID(tree, "time-picker-save")?.props.onPress as () => void)()
    expect(setUncontrolled()).not.toHaveBeenCalled()
  })

  it("throws a clear error for a bad value, range or step", () => {
    withHooks()
    expect(() => TimePicker({ value: "9:30" })).toThrow(
      'TimePicker: value "9:30" is not a 24-hour HH:mm time'
    )
    withHooks()
    expect(() => TimePicker({ defaultValue: "24:00" })).toThrow(
      'TimePicker: defaultValue "24:00" is not a 24-hour HH:mm time'
    )
    withHooks()
    expect(() => TimePicker({ min: "18:00", max: "09:00" })).toThrow(
      "TimePicker: min 18:00 is after max 09:00"
    )
    withHooks()
    expect(() => TimePicker({ minuteStep: 7 })).toThrow(
      "TimePicker: minuteStep 7 must be a whole number that divides 60"
    )
  })
})

describe("TimePicker wheels (Native)", () => {
  it("lists hours 12 to 11, minutes by step, and AM/PM", () => {
    const { wheels } = renderWheels(at(9, 30), { minuteStep: 15 })
    const label = (testID: string) =>
      (
        (byTestID(wheels, testID)?.props.options ?? []) as { label: string }[]
      ).map((option) => option.label)

    expect(label("time-picker-hour")).toEqual([
      "12",
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "09",
      "10",
      "11",
    ])
    expect(label("time-picker-minute")).toEqual(["00", "15", "30", "45"])
    expect(label("time-picker-meridiem")).toEqual(["AM", "PM"])
  })

  it("is one adjustable element per column, read as hours, minutes and AM or PM", () => {
    const { wheels } = renderWheels(at(21, 1))
    const hour = renderWheel(wheels, "time-picker-hour").column
    const minute = renderWheel(wheels, "time-picker-minute").column
    const meridiem = renderWheel(wheels, "time-picker-meridiem").column

    expect(hour.props.accessibilityRole).toBe("adjustable")
    expect(hour.props.accessibilityLabel).toBe("Hour")
    expect(hour.props.accessibilityValue).toEqual({ text: "9 hours" })
    expect(minute.props.accessibilityValue).toEqual({ text: "1 minute" })
    expect(meridiem.props.accessibilityLabel).toBe("AM or PM")
    expect(meridiem.props.accessibilityValue).toEqual({ text: "PM" })
    expect(hour.props.accessibilityActions).toEqual([
      { name: "increment" },
      { name: "decrement" },
    ])
  })

  it("steps with increment and decrement, looping hours and minutes but not AM/PM", () => {
    const { wheels } = renderWheels(at(23, 59))
    const hour = renderWheel(wheels, "time-picker-hour")
    const minute = renderWheel(wheels, "time-picker-minute")
    const meridiem = renderWheel(wheels, "time-picker-meridiem")

    act(hour.column, "increment")
    expect(hour.onSelect).toHaveBeenLastCalledWith(12)
    act(minute.column, "increment")
    expect(minute.onSelect).toHaveBeenLastCalledWith(0)
    act(meridiem.column, "increment")
    expect(meridiem.onSelect).not.toHaveBeenCalled()
    act(meridiem.column, "decrement")
    expect(meridiem.onSelect).toHaveBeenLastCalledWith("AM")
  })

  it("follows the finger and selects the row it settles on, looping 59 to 00", () => {
    const { wheels } = renderWheels(at(10, 59))
    const { pan, offset, onSelect } = renderWheel(wheels, "time-picker-minute")

    expect(pan.config).toMatchObject({ activeOffsetY: [-4, 4] })
    pan.onStartHandler?.()
    pan.onUpdateHandler?.({ translationY: -TIME_PICKER_ROW_HEIGHT * 1.4 })
    expect(offset.value).toBeCloseTo(60.4)
    pan.onEndHandler?.({ velocityY: 0 })
    expect(offset.value).toBe(60)
    expect(onSelect).toHaveBeenLastCalledWith(0)
  })

  it("carries a flick a few rows further, but not under Reduce Motion", () => {
    const flick = -20 * TIME_PICKER_ROW_HEIGHT
    const { wheels } = renderWheels(at(10, 0))
    const minute = renderWheel(wheels, "time-picker-minute")
    drag(minute.pan, 1, flick)
    expect(minute.onSelect).toHaveBeenLastCalledWith(4)

    reducedMotion.enabled = true
    const still = renderWheel(
      renderWheels(at(10, 0)).wheels,
      "time-picker-minute"
    )
    drag(still.pan, 1, flick)
    expect(still.onSelect).toHaveBeenLastCalledWith(1)
  })

  it("stops AM/PM at its ends, with a rubber band while dragging", () => {
    const { wheels } = renderWheels(at(9, 0))
    const { pan, offset, onSelect } = renderWheel(
      wheels,
      "time-picker-meridiem"
    )

    pan.onStartHandler?.()
    pan.onUpdateHandler?.({ translationY: TIME_PICKER_ROW_HEIGHT })
    expect(offset.value).toBeCloseTo(-0.25)
    pan.onEndHandler?.({ velocityY: 0 })
    expect(onSelect).toHaveBeenLastCalledWith("AM")

    drag(pan, 3)
    expect(onSelect).toHaveBeenLastCalledWith("PM")
  })

  it("scrolls a tapped row to the centre, and ignores a tap on the centre", () => {
    const { wheels } = renderWheels(at(9, 0))
    const { tap, onSelect } = renderWheel(wheels, "time-picker-hour")

    tap.onEndHandler?.({ y: TIME_PICKER_ROW_HEIGHT * 2.5 })
    expect(onSelect).not.toHaveBeenCalled()
    tap.onEndHandler?.({ y: TIME_PICKER_ROW_HEIGHT * 0.5 })
    expect(onSelect).toHaveBeenLastCalledWith(7)
    const below = renderWheel(renderWheels(at(9, 0)).wheels, "time-picker-hour")
    below.tap.onEndHandler?.({ y: TIME_PICKER_ROW_HEIGHT * 3.5 })
    expect(below.onSelect).toHaveBeenLastCalledWith(10)
  })

  it("mutes and strikes through times outside min and max", () => {
    const range = { min: "09:00", max: "18:00" }
    const morning = renderWheels(at(9, 0), range).wheels
    const hours = renderWheel(morning, "time-picker-hour").labels
    expect(hours[9]?.className).toBeUndefined()
    expect(hours[8]?.className).toContain("line-through")
    expect(hours[0]?.className).toContain("line-through")

    const evening = renderWheels(at(18, 0), range).wheels
    const minutes = renderWheel(evening, "time-picker-minute").labels
    expect(minutes[0]?.className).toBeUndefined()
    expect(minutes[1]?.className).toContain("line-through")
    expect(minutes[1]?.color).toBe("text-muted")

    const late = renderWheels(at(13, 0), { min: "13:00" }).wheels
    const meridiems = renderWheel(late, "time-picker-meridiem").labels
    expect(meridiems[0]?.className).toContain("line-through")
  })

  it("settles a pick outside min and max on the nearest time inside", () => {
    const { tree, setDraft } = renderPicker(
      { min: "09:00", max: "18:00" },
      { draft: at(9, 30) }
    )
    const pick = byName(tree, "TimeWheels")?.props.pick as (
      part: object
    ) => void

    pick({ meridiem: "PM" })
    expect(nextDraft(setDraft, at(9, 30))).toEqual(at(18, 0))
    pick({ hour: 3 })
    expect(nextDraft(setDraft, at(9, 30))).toEqual(at(9, 0))
    pick({ hour: 10 })
    expect(nextDraft(setDraft, at(9, 30))).toEqual(at(10, 30))
  })
})
