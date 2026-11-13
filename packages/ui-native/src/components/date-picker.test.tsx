import type { PickerState } from "@krew/ui-shared/calendar"
import * as React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import type { MockPanGesture } from "../__mocks__/react-native-gesture-handler"
import { reducedMotion } from "../__mocks__/react-native-reanimated"
import { DatePicker, type DatePickerProps } from "./date-picker"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

type Setter = ReturnType<typeof vi.fn>

function withHooks(overrides: { open?: boolean; picker?: PickerState } = {}) {
  const setters: Setter[] = []
  const values = [overrides.open, undefined, overrides.picker]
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
      useRef: <T,>(current: T) => ({ current }),
      useLayoutEffect: (effect: () => void) => effect(),
    }
  }
  return { setOpen: () => setters[0], setPicker: () => setters[2] }
}

afterEach(() => {
  if (internals) internals.H = null
  reducedMotion.enabled = false
})

type Node = React.ReactElement<Record<string, unknown>>
type Render = (props: Record<string, unknown>) => Node

const childrenOf = (node: Node) =>
  React.Children.toArray(node.props.children as React.ReactNode) as Node[]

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

const arrow = (node: React.ReactNode, label: string) =>
  findAll(node, (n) => n.props.label === label)[0]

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

const TODAY = "2024-12-07"

function renderPicker(props: DatePickerProps = {}, overrides = {}) {
  const hooks = withHooks(overrides)
  const tree = DatePicker({ today: TODAY, ...props })
  return { tree, ...hooks }
}

const dayState = (
  overrides: Partial<Extract<PickerState, { view: "day" }>> = {}
): PickerState => ({
  view: "day",
  visible: { year: 2024, month: 12 },
  focused: { year: 2024, month: 12, day: 7 },
  draft: null,
  ...overrides,
})

function renderDayGrid(picker: PickerState, props: DatePickerProps = {}) {
  const { tree, setPicker } = renderPicker(props, { picker })
  const grid = byName(tree, "DayGrid")
  const dispatch = vi.fn()
  const detector = render({
    ...grid,
    props: { ...grid?.props, dispatch },
  } as Node)
  const slide = grid?.props.slide as { offset: { value: number } }
  return {
    detector,
    view: childrenOf(detector)[0] ?? detector,
    dispatch,
    setPicker,
    slide,
  }
}

const nextVisible = (
  setPicker: () => Setter | undefined,
  from: PickerState
) => {
  const updater = setPicker()?.mock.calls.at(-1)?.[0] as (
    state: PickerState
  ) => PickerState
  return updater(from).visible
}

const layOut = (view: Node, width: number) =>
  (
    byTestID(view, "date-picker-weeks")?.props.onLayout as (
      event: unknown
    ) => void
  )({
    nativeEvent: { layout: { width } },
  })

describe("DatePicker (Native)", () => {
  it("is a 48pt field with a calendar icon and the placeholder", () => {
    const { tree } = renderPicker()
    const trigger = byTestID(tree, "date-picker")

    expect(trigger?.props.className).toContain("h-12")
    expect(trigger?.props.className).toContain("rounded-button")
    expect(
      findAll(trigger, (n) => n.props.name === "CalendarBlank")
    ).toHaveLength(1)
    expect(trigger?.props.accessibilityRole).toBe("button")
    expect(trigger?.props.accessibilityLabel).toBe("Select a date")
  })

  it("shows the value and adds it to the field label", () => {
    const { tree } = renderPicker({
      defaultValue: "2024-12-19",
      accessibilityLabel: "Leave date",
    })
    expect(byTestID(tree, "date-picker")?.props.accessibilityLabel).toBe(
      "Leave date, 19 Dec 2024"
    )
  })

  it("plugs into Field like an input group", () => {
    expect(
      (DatePicker as unknown as { __inputPrimitive: string }).__inputPrimitive
    ).toBe("group")
  })

  it("shows invalid and disabled states", () => {
    const invalid = byTestID(
      renderPicker({ invalid: true }).tree,
      "date-picker"
    )
    expect(invalid?.props.className).toContain("border-status-rejected")

    const disabled = byTestID(
      renderPicker({ disabled: true }).tree,
      "date-picker"
    )
    expect(disabled?.props.disabled).toBe(true)
    expect(disabled?.props.accessibilityState).toEqual({
      disabled: true,
      expanded: false,
    })
  })

  it("resets the picker to the value and opens the sheet on press", () => {
    const { tree, setOpen, setPicker } = renderPicker({
      defaultValue: "2025-03-14",
    })
    ;(byTestID(tree, "date-picker")?.props.onPress as () => void)()

    expect(setPicker()).toHaveBeenCalledWith(
      expect.objectContaining({
        view: "day",
        visible: { year: 2025, month: 3 },
      })
    )
    expect(setOpen()).toHaveBeenCalledWith(true)
  })

  it("titles the sheet Date, or the title prop", () => {
    expect(
      findAll(renderPicker().tree, (n) => n.props.children === "Date")
    ).not.toHaveLength(0)
    expect(
      findAll(
        renderPicker({ title: "Start date" }).tree,
        (n) => n.props.children === "Start date"
      )
    ).not.toHaveLength(0)
  })

  it("commits the draft only on Save", () => {
    const onValueChange = vi.fn()
    const picker = dayState({ draft: { year: 2024, month: 12, day: 19 } })
    const { tree, setOpen } = renderPicker(
      { onValueChange },
      { picker, open: true }
    )
    const save = byTestID(tree, "date-picker-save")

    expect(save?.props.disabled).toBe(false)
    ;(save?.props.onPress as () => void)()
    expect(onValueChange).toHaveBeenCalledWith("2024-12-19")
    expect(setOpen()).toHaveBeenCalledWith(false)
  })

  it("disables Save until a day is picked", () => {
    const { tree } = renderPicker({}, { picker: dayState(), open: true })
    expect(byTestID(tree, "date-picker-save")?.props.disabled).toBe(true)
  })

  it("throws a clear error for a value that is not YYYY-MM-DD", () => {
    withHooks()
    expect(() => DatePicker({ value: "07/12/2024" })).toThrow(
      '[DatePicker] value "07/12/2024" is not a YYYY-MM-DD date'
    )
  })
})

describe("DatePicker day grid (Native)", () => {
  it("lays out 6 weeks under a Monday-first header, or Sunday first", () => {
    const { view } = renderDayGrid(dayState())
    const rows = childrenOf(view)
    const weeks = byTestID(view, "date-picker-weeks") as Node
    const sliding = childrenOf(childrenOf(weeks)[0] as Node)[0] as Node
    expect(childrenOf(sliding)).toHaveLength(6)
    const header = childrenOf(rows[0] as Node).map(
      (cell) => childrenOf(cell)[0]?.props.children
    )
    expect(header.join("")).toBe("MTWTFSS")
    expect(rows[0]?.props.importantForAccessibility).toBe("no-hide-descendants")

    const sunday = renderDayGrid(dayState(), { weekStartsOn: 0 }).view
    const first = childrenOf(childrenOf(sunday)[0] as Node)[0]
    expect(childrenOf(first as Node)[0]?.props.children).toBe("S")
  })

  it("names each day with its full date, and marks today, selected and unavailable", () => {
    const { view } = renderDayGrid(
      dayState({ draft: { year: 2024, month: 12, day: 7 } }),
      {
        isDateDisabled: (iso) => iso === "2024-12-08",
      }
    )
    const today = byTestID(view, "date-picker-day-2024-12-07")
    const off = byTestID(view, "date-picker-day-2024-12-08")

    expect(today?.props.accessibilityLabel).toBe(
      "Saturday, 7 December 2024, today, selected"
    )
    expect(today?.props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    })
    expect(today?.props.className).toContain("bg-brand-strong")
    expect(off?.props.accessibilityLabel).toBe(
      "Sunday, 8 December 2024, unavailable"
    )
    expect(off?.props.disabled).toBe(true)
  })

  it("rings today in brand when it is not selected, and keeps cells at least 40 × 44", () => {
    const { view } = renderDayGrid(dayState())
    const today = byTestID(view, "date-picker-day-2024-12-07")
    expect(today?.props.className).toContain("border-brand")
    expect(today?.props.className).toContain("h-11")
    expect(today?.props.className).toContain("min-w-10")
  })

  it("mutes days from the neighbouring months", () => {
    const { view } = renderDayGrid(dayState())
    const label = (iso: string) =>
      childrenOf(byTestID(view, `date-picker-day-${iso}`) as Node)[0]
    expect(label("2024-11-30")?.props.color).toBe("text-muted")
    expect(label("2024-12-02")?.props.color).toBe("text")
  })

  it("dispatches selectDay on press", () => {
    const { view, dispatch } = renderDayGrid(dayState())
    ;(
      byTestID(view, "date-picker-day-2025-01-02")?.props.onPress as () => void
    )()
    expect(dispatch).toHaveBeenCalledWith({
      type: "selectDay",
      date: { year: 2025, month: 1, day: 2 },
      disabled: false,
    })
  })

  it("moves the weeks with the finger, and rubber-bands past a limit", () => {
    const { detector, slide } = renderDayGrid(dayState(), { max: "2024-12-31" })
    const gesture = detector.props.gesture as MockPanGesture
    expect(gesture.config).toMatchObject({ failOffsetY: [-12, 12] })

    gesture.onUpdateHandler?.({ translationX: 60 })
    expect(slide.offset.value).toBe(60)
    gesture.onUpdateHandler?.({ translationX: -80 })
    expect(slide.offset.value).toBe(-20)
  })

  it("slides the month out, then changes month, on a long or fast swipe", () => {
    const { detector, view, setPicker, slide } = renderDayGrid(dayState())
    const gesture = detector.props.gesture as MockPanGesture
    layOut(view, 320)

    gesture.onEndHandler?.({ translationX: -80, velocityX: -200 })
    expect(slide.offset.value).toBe(-320)
    expect(nextVisible(setPicker, dayState())).toEqual({ year: 2025, month: 1 })

    gesture.onEndHandler?.({ translationX: 20, velocityX: 900 })
    expect(slide.offset.value).toBe(320)
    expect(nextVisible(setPicker, dayState())).toEqual({
      year: 2024,
      month: 11,
    })
  })

  it("springs back on a short slow swipe, or one past a limit", () => {
    const { detector, setPicker, slide } = renderDayGrid(dayState(), {
      min: "2024-12-01",
    })
    const gesture = detector.props.gesture as MockPanGesture

    gesture.onUpdateHandler?.({ translationX: 30 })
    gesture.onEndHandler?.({ translationX: 30, velocityX: 100 })
    expect(slide.offset.value).toBe(0)
    gesture.onEndHandler?.({ translationX: 120, velocityX: 900 })
    expect(slide.offset.value).toBe(0)
    expect(setPicker()).not.toHaveBeenCalled()
  })

  it("changes month at once, without following the finger, under Reduce Motion", () => {
    reducedMotion.enabled = true
    const { detector, view, setPicker, slide } = renderDayGrid(dayState())
    const gesture = detector.props.gesture as MockPanGesture
    layOut(view, 320)

    gesture.onUpdateHandler?.({ translationX: -90 })
    expect(slide.offset.value).toBe(0)
    gesture.onEndHandler?.({ translationX: -90, velocityX: 0 })
    expect(slide.offset.value).toBe(0)
    expect(nextVisible(setPicker, dayState())).toEqual({ year: 2025, month: 1 })
  })
})

describe("DatePicker header and views (Native)", () => {
  const header = (picker: PickerState, props: DatePickerProps = {}) => {
    const { tree } = renderPicker(props, { picker })
    const dispatch = vi.fn()
    const node = byName(tree, "PickerHeader")
    return {
      view: render({ ...node, props: { ...node?.props, dispatch } } as Node),
      dispatch,
    }
  }

  it("labels the month and year buttons as pickers and disables arrows at the limits", () => {
    const { view, dispatch } = header(
      dayState({ visible: { year: 2024, month: 12 } }),
      {
        min: "2024-12-01",
        max: "2025-02-10",
      }
    )
    expect(byTestID(view, "date-picker-month")?.props.accessibilityLabel).toBe(
      "December, choose month"
    )
    expect(byTestID(view, "date-picker-year")?.props.accessibilityLabel).toBe(
      "2024, choose year"
    )
    expect(arrow(view, "Previous month")?.props.disabled).toBe(true)
    expect(arrow(view, "Next month")?.props.disabled).toBe(false)

    ;(byTestID(view, "date-picker-month")?.props.onPress as () => void)()
    expect(dispatch).toHaveBeenCalledWith({ type: "openMonths" })
  })

  it("slides to the next month from the arrow too", () => {
    const { tree, setPicker } = renderPicker({}, { picker: dayState() })
    const node = byName(tree, "PickerHeader")
    const view = render(node)
    ;(arrow(view, "Next month")?.props.onPress as () => void)()
    expect(nextVisible(setPicker, dayState())).toEqual({ year: 2025, month: 1 })
  })

  it("shows the month grid with months outside the range disabled", () => {
    const picker: PickerState = { ...dayState(), view: "month" }
    const { tree } = renderPicker({ min: "2024-03-10" }, { picker })
    const grid = render(byName(tree, "MonthGrid"))
    const option = (month: number) =>
      render(byTestID(grid, `date-picker-month-${month}`))

    expect(option(2).props.disabled).toBe(true)
    expect(option(3).props.disabled).toBe(false)
    expect(option(12).props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    })
    expect(option(12).props.accessibilityLabel).toBe("December")
  })

  it("shows the year block x−10 to x+10 and pages it", () => {
    const picker: PickerState = {
      ...dayState(),
      view: "year",
      blockCenter: 2024,
    }
    const { view, dispatch } = header(picker, { max: "2030-01-01" })
    expect(
      findAll(view, (n) => n.props.children === "2014 – 2034")
    ).toHaveLength(1)
    expect(arrow(view, "Next years")?.props.disabled).toBe(true)
    ;(arrow(view, "Previous years")?.props.onPress as () => void)()
    expect(dispatch).toHaveBeenCalledWith({ type: "showYearBlock", offset: -1 })

    const { tree } = renderPicker({ max: "2030-01-01" }, { picker })
    const years = render(byName(tree, "YearGrid"))
    expect(childrenOf(years)).toHaveLength(21)
    expect(
      render(byTestID(years, "date-picker-year-2031")).props.disabled
    ).toBe(true)
  })
})
