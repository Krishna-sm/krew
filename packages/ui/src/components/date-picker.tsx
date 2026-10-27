"use client"

import {
  buildMonthGrid,
  canShowMonth,
  createPickerReducer,
  dayAccessibleName,
  formatIsoDate,
  formatMonthYear,
  formatShortDate,
  initialPickerState,
  isDayDisabled,
  isDayNavigationKey,
  isMonthDisabled,
  isSameDate,
  isYearBlockDisabled,
  isYearDisabled,
  localToday,
  MONTH_NAMES,
  parseIsoDate,
  weekdayHeader,
  YEAR_BLOCK_SIZE,
  yearBlock,
  type CalendarDate,
  type DateConstraints,
  type MonthCell,
  type PickerEvent,
  type PickerState,
  type WeekStart,
} from "@krew/ui-shared/calendar"
import * as React from "react"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { useField } from "./field"
import { Icon } from "./icon"
import { Modal } from "./modal"
import { Typography } from "./typography"

export interface DatePickerProps {
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string) => void
  min?: string
  max?: string
  isDateDisabled?: (date: string) => boolean
  weekStartsOn?: WeekStart
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  title?: string
  today?: string
  id?: string
  className?: string
  "aria-label"?: string
}

const SWIPE_DISTANCE = 48

function parseDateProp(name: string, value: string | null | undefined) {
  if (value === null || value === undefined) return null
  const date = parseIsoDate(value)
  if (!date) {
    throw new Error(`[DatePicker] ${name} "${value}" is not a YYYY-MM-DD date`)
  }
  return date
}

export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  isDateDisabled,
  weekStartsOn = 1,
  placeholder = "Select a date",
  disabled,
  invalid,
  title = "Date",
  today,
  id,
  className,
  "aria-label": ariaLabel,
}: DatePickerProps) {
  const field = useField()
  const valueId = React.useId()
  const [open, setOpen] = React.useState(false)
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)

  const selected = parseDateProp(
    "value",
    value === undefined ? uncontrolledValue : value
  )
  const minDate = parseDateProp("min", min)
  const maxDate = parseDateProp("max", max)
  const todayDate = parseDateProp("today", today) ?? localToday(new Date())
  const constraints: DateConstraints = {
    min: minDate,
    max: maxDate,
    isDateDisabled,
  }

  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const displayText = selected ? formatShortDate(selected) : placeholder

  const save = (date: CalendarDate) => {
    const iso = formatIsoDate(date)
    if (value === undefined) setUncontrolledValue(iso)
    onValueChange?.(iso)
    setOpen(false)
  }

  return (
    <Modal open={open} onOpenChange={setOpen}>
      <Modal.Trigger
        id={id ?? field?.controlId}
        disabled={isDisabled}
        aria-haspopup="dialog"
        aria-invalid={isInvalid || undefined}
        aria-describedby={field?.errorId ?? field?.descriptionId}
        aria-labelledby={field ? `${field.labelId} ${valueId}` : undefined}
        aria-label={
          field || !ariaLabel ? undefined : `${ariaLabel}, ${displayText}`
        }
        className={cn(
          "flex h-12 w-full cursor-pointer flex-row items-center gap-2 rounded-button border border-border bg-surface px-4 text-left transition-colors outline-none hover:border-text-muted/40 focus-visible:border-brand focus-visible:ring-[0.5px] focus-visible:ring-brand focus-visible:ring-inset",
          isInvalid &&
            "border-status-rejected ring-[0.5px] ring-status-rejected ring-inset hover:border-status-rejected focus-visible:border-status-rejected focus-visible:ring-status-rejected",
          isDisabled &&
            "cursor-not-allowed bg-bg opacity-50 hover:border-border",
          className
        )}
      >
        <Icon name="CalendarBlank" size="sm" color="text-muted" />
        <Typography
          as="span"
          id={valueId}
          variant="body-14"
          color={selected ? "text" : "text-muted"}
          className="truncate"
        >
          {displayText}
        </Typography>
      </Modal.Trigger>
      <Modal.Backdrop />
      <Modal.Content className="sm:max-w-sm">
        <Modal.Header>
          <Modal.Title>{title}</Modal.Title>
          <Modal.CloseButton />
        </Modal.Header>
        <DatePickerPanel
          value={selected}
          today={todayDate}
          constraints={constraints}
          weekStartsOn={weekStartsOn}
          onSave={save}
        />
      </Modal.Content>
    </Modal>
  )
}

interface PanelProps {
  value: CalendarDate | null
  today: CalendarDate
  constraints: DateConstraints
  weekStartsOn: WeekStart
  onSave: (date: CalendarDate) => void
}

interface ViewProps<V extends PickerState["view"]> {
  state: Extract<PickerState, { view: V }>
  dispatch: React.Dispatch<PickerEvent>
  constraints: DateConstraints
}

function DatePickerPanel({
  value,
  today,
  constraints,
  weekStartsOn,
  onSave,
}: PanelProps) {
  const [state, dispatch] = React.useReducer(
    createPickerReducer(constraints),
    null,
    () => initialPickerState(value, today, constraints)
  )
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const previousView = React.useRef(state.view)

  React.useEffect(() => {
    if (previousView.current === state.view) return
    previousView.current = state.view
    bodyRef.current?.querySelector<HTMLElement>("[data-picker-focus]")?.focus()
  }, [state.view])

  const draft = state.draft

  return (
    <>
      <Modal.Body>
        <div ref={bodyRef} className="flex flex-col gap-3">
          <PickerHeader
            state={state}
            dispatch={dispatch}
            constraints={constraints}
          />
          {state.view === "day" && (
            <DayGrid
              state={state}
              dispatch={dispatch}
              constraints={constraints}
              today={today}
              weekStartsOn={weekStartsOn}
            />
          )}
          {state.view === "month" && (
            <MonthGrid
              state={state}
              dispatch={dispatch}
              constraints={constraints}
            />
          )}
          {state.view === "year" && (
            <YearGrid
              state={state}
              dispatch={dispatch}
              constraints={constraints}
            />
          )}
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button
          className="w-full"
          disabled={!draft}
          onClick={() => draft && onSave(draft)}
        >
          Save
        </Button>
      </Modal.Footer>
    </>
  )
}

function ArrowButton({
  direction,
  label,
  disabled,
  onClick,
}: {
  direction: "previous" | "next"
  label: string
  disabled: boolean
  onClick: () => void
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="size-10 px-0 text-text"
    >
      <Icon name={direction === "previous" ? "CaretLeft" : "CaretRight"} />
    </Button>
  )
}

function PickerHeader({
  state,
  dispatch,
  constraints,
}: ViewProps<PickerState["view"]>) {
  const { year, month } = state.visible

  const yearButton = (
    <Button
      variant="ghost"
      size="sm"
      aria-label={`${year}, choose year`}
      onClick={() => dispatch({ type: "openYears" })}
      className="text-text"
    >
      {year}
      <Icon name="CaretDown" size="sm" />
    </Button>
  )

  if (state.view === "year") {
    const block = yearBlock(state.blockCenter)
    return (
      <div className="flex items-center justify-between">
        <ArrowButton
          direction="previous"
          label="Previous years"
          disabled={isYearBlockDisabled(
            state.blockCenter - YEAR_BLOCK_SIZE,
            constraints
          )}
          onClick={() => dispatch({ type: "showYearBlock", offset: -1 })}
        />
        <Typography as="span" variant="subhead-16" color="text">
          {block[0]} – {block[block.length - 1]}
        </Typography>
        <ArrowButton
          direction="next"
          label="Next years"
          disabled={isYearBlockDisabled(
            state.blockCenter + YEAR_BLOCK_SIZE,
            constraints
          )}
          onClick={() => dispatch({ type: "showYearBlock", offset: 1 })}
        />
      </div>
    )
  }

  if (state.view === "month") {
    return <div className="flex items-center justify-center">{yearButton}</div>
  }

  return (
    <div className="flex items-center justify-between">
      <ArrowButton
        direction="previous"
        label="Previous month"
        disabled={!canShowMonth(state.visible, -1, constraints)}
        onClick={() => dispatch({ type: "showMonth", offset: -1 })}
      />
      <div className="flex items-center" aria-live="polite">
        <Button
          variant="ghost"
          size="sm"
          aria-label={`${MONTH_NAMES[month - 1]}, choose month`}
          onClick={() => dispatch({ type: "openMonths" })}
          className="text-text"
        >
          {MONTH_NAMES[month - 1]}
          <Icon name="CaretDown" size="sm" />
        </Button>
        {yearButton}
      </div>
      <ArrowButton
        direction="next"
        label="Next month"
        disabled={!canShowMonth(state.visible, 1, constraints)}
        onClick={() => dispatch({ type: "showMonth", offset: 1 })}
      />
    </div>
  )
}

function DayGrid({
  state,
  dispatch,
  constraints,
  today,
  weekStartsOn,
}: ViewProps<"day"> & { today: CalendarDate; weekStartsOn: WeekStart }) {
  const gridRef = React.useRef<HTMLDivElement>(null)
  const swipeStartX = React.useRef<number | null>(null)
  const focusAfterMove = React.useRef(false)
  const focusedIso = formatIsoDate(state.focused)

  React.useEffect(() => {
    if (!focusAfterMove.current) return
    focusAfterMove.current = false
    gridRef.current
      ?.querySelector<HTMLElement>(`[data-date="${focusedIso}"]`)
      ?.focus()
  }, [focusedIso])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (isDayNavigationKey(event.key)) {
      event.preventDefault()
      focusAfterMove.current = true
      dispatch({ type: "moveFocus", key: event.key, weekStartsOn })
      return
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      dispatch({
        type: "selectDay",
        date: state.focused,
        disabled: isDayDisabled(state.focused, constraints, focusedIso),
      })
    }
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    swipeStartX.current = event.pointerType === "mouse" ? null : event.clientX
  }

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const startX = swipeStartX.current
    swipeStartX.current = null
    if (startX === null) return
    const distance = event.clientX - startX
    if (Math.abs(distance) < SWIPE_DISTANCE) return
    dispatch({ type: "showMonth", offset: distance < 0 ? 1 : -1 })
  }

  return (
    <div
      ref={gridRef}
      role="grid"
      aria-label={formatMonthYear(state.visible)}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="flex touch-pan-y flex-col gap-1 select-none"
    >
      <div role="row" className="grid grid-cols-7">
        {weekdayHeader(weekStartsOn).map((weekday) => (
          <div
            key={weekday.name}
            role="columnheader"
            aria-label={weekday.name}
            className="flex h-8 items-center justify-center"
          >
            <Typography
              as="span"
              variant="caption-12-medium"
              color="text-muted"
            >
              {weekday.short}
            </Typography>
          </div>
        ))}
      </div>
      {buildMonthGrid(state.visible, weekStartsOn).map((week) => (
        <div
          key={formatIsoDate(week[0]?.date ?? state.focused)}
          role="row"
          className="grid grid-cols-7"
        >
          {week.map((cell) => (
            <DayCell
              key={formatIsoDate(cell.date)}
              cell={cell}
              state={state}
              dispatch={dispatch}
              constraints={constraints}
              today={today}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

function DayCell({
  cell,
  state,
  dispatch,
  constraints,
  today,
}: ViewProps<"day"> & { cell: MonthCell; today: CalendarDate }) {
  const iso = formatIsoDate(cell.date)
  const disabled = isDayDisabled(cell.date, constraints, iso)
  const selected = isSameDate(cell.date, state.draft)
  const isToday = isSameDate(cell.date, today)
  const focused = isSameDate(cell.date, state.focused)

  return (
    <div
      role="gridcell"
      data-date={iso}
      data-picker-focus={focused || undefined}
      tabIndex={focused ? 0 : -1}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      aria-label={dayAccessibleName(cell.date, {
        today: isToday,
        selected,
        disabled,
      })}
      onClick={() => dispatch({ type: "selectDay", date: cell.date, disabled })}
      className={cn(
        "mx-auto flex h-11 w-full max-w-12 min-w-10 cursor-pointer items-center justify-center rounded-button outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
        cell.inMonth ? "text-text" : "text-text-muted",
        isToday && !selected && "ring-1 ring-brand ring-inset",
        selected && "bg-brand-strong text-surface",
        !selected && !disabled && "hover:bg-bg",
        disabled && "cursor-not-allowed text-text-muted line-through opacity-50"
      )}
    >
      <Typography as="span" variant={selected ? "body-14-medium" : "body-14"}>
        {cell.date.day}
      </Typography>
    </div>
  )
}

function MonthGrid({ state, dispatch, constraints }: ViewProps<"month">) {
  const { year } = state.visible
  return (
    <div
      role="group"
      aria-label={`Months in ${year}`}
      className="grid grid-cols-3 gap-2"
    >
      {MONTH_NAMES.map((name, index) => {
        const month = index + 1
        const current = month === state.visible.month
        return (
          <Button
            key={name}
            variant={current ? "primary" : "ghost"}
            aria-label={name}
            aria-pressed={current}
            data-picker-focus={current || undefined}
            disabled={isMonthDisabled({ year, month }, constraints)}
            onClick={() => dispatch({ type: "selectMonth", month })}
            className={current ? undefined : "text-text"}
          >
            {name.slice(0, 3)}
          </Button>
        )
      })}
    </div>
  )
}

function YearGrid({ state, dispatch, constraints }: ViewProps<"year">) {
  return (
    <div role="group" aria-label="Years" className="grid grid-cols-3 gap-2">
      {yearBlock(state.blockCenter).map((year) => {
        const current = year === state.visible.year
        return (
          <Button
            key={year}
            variant={current ? "primary" : "ghost"}
            aria-pressed={current}
            data-picker-focus={current || undefined}
            disabled={isYearDisabled(year, constraints)}
            onClick={() => dispatch({ type: "selectYear", year })}
            className={current ? undefined : "text-text"}
          >
            {year}
          </Button>
        )
      })}
    </div>
  )
}
