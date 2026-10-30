"use client"

import {
  buildMonthGrid,
  canShowMonth,
  clampDate,
  createPickerReducer,
  dayAccessibleName,
  daysInMonth,
  formatIsoDate,
  formatMonthYear,
  formatShortDate,
  initialPickerState,
  isDayDisabled,
  isDayNavigationKey,
  isMonthDisabled,
  isSameDate,
  isYearDisabled,
  localToday,
  MONTH_NAMES,
  parseIsoDate,
  weekdayHeader,
  type CalendarDate,
  type DateConstraints,
  type MonthCell,
  type PickerEvent,
  type PickerState,
  type WeekStart,
} from "@krew/ui-shared/calendar"
import * as React from "react"
import { FieldContext, useField } from "../../hooks/use-field"
import { cn } from "../../lib/utils"
import { Button } from "../button"
import { Icon } from "../icon"
import { Popover } from "../popover"
import { Select, SelectOption } from "../select"
import { Typography } from "../typography"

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

type WebPickerEvent =
  | PickerEvent
  | { type: "setMonth"; month: number }
  | { type: "setYear"; year: number }

function webPickerReducer(constraints: DateConstraints) {
  const baseReducer = createPickerReducer(constraints)

  return function pickerReducer(
    state: PickerState,
    event: WebPickerEvent
  ): PickerState {
    if (event.type === "setMonth") {
      const visible = { year: state.visible.year, month: event.month }
      if (isMonthDisabled(visible, constraints)) return state
      const maxDays = daysInMonth(visible.year, visible.month)
      const focused = clampDate(
        {
          ...visible,
          day: Math.min(state.focused.day, maxDays),
        },
        constraints
      )
      return { ...state, view: "day", visible, focused }
    }

    if (event.type === "setYear") {
      if (isYearDisabled(event.year, constraints)) return state
      let month = state.visible.month
      if (
        constraints.min &&
        event.year === constraints.min.year &&
        month < constraints.min.month
      ) {
        month = constraints.min.month
      }
      if (
        constraints.max &&
        event.year === constraints.max.year &&
        month > constraints.max.month
      ) {
        month = constraints.max.month
      }
      const visible = { year: event.year, month }
      if (isMonthDisabled(visible, constraints)) return state
      const maxDays = daysInMonth(visible.year, visible.month)
      const focused = clampDate(
        {
          ...visible,
          day: Math.min(state.focused.day, maxDays),
        },
        constraints
      )
      return { ...state, view: "day", visible, focused }
    }

    return baseReducer(state, event)
  }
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
    <Popover open={open} onOpenChange={setOpen} showPlacement={false}>
      <Popover.Trigger
        id={id ?? field?.controlId}
        disabled={isDisabled}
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
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="start"
          sideOffset={4}
          collisionPadding={12}
          className="max-w-[calc(100vw-24px)]"
        >
          <Popover.Popup
            aria-label={title}
            className="w-[calc(100vw-24px)] max-w-sm p-3 sm:w-[336px] sm:max-w-none sm:p-4"
          >
            <FieldContext.Provider value={null}>
              <DatePickerPanel
                value={selected}
                today={todayDate}
                constraints={constraints}
                weekStartsOn={weekStartsOn}
                onSave={save}
              />
            </FieldContext.Provider>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover>
  )
}

interface PanelProps {
  value: CalendarDate | null
  today: CalendarDate
  constraints: DateConstraints
  weekStartsOn: WeekStart
  onSave: (date: CalendarDate) => void
}

function DatePickerPanel({
  value,
  today,
  constraints,
  weekStartsOn,
  onSave,
}: PanelProps) {
  const [state, dispatch] = React.useReducer(
    webPickerReducer(constraints),
    null,
    () => initialPickerState(value, today, constraints)
  )

  const draft = state.draft

  return (
    <div className="flex flex-col gap-3">
      <PickerHeader
        state={state}
        dispatch={dispatch}
        constraints={constraints}
        today={today}
      />
      <DayGrid
        state={state}
        dispatch={dispatch}
        constraints={constraints}
        today={today}
        weekStartsOn={weekStartsOn}
      />
      <Button
        className="w-full mt-1"
        disabled={!draft}
        onClick={() => draft && onSave(draft)}
      >
        Save
      </Button>
    </div>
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
      className="size-9 shrink-0 px-0 text-text"
    >
      <Icon name={direction === "previous" ? "CaretLeft" : "CaretRight"} />
    </Button>
  )
}

function PickerHeader({
  state,
  dispatch,
  constraints,
  today,
}: {
  state: PickerState
  dispatch: React.Dispatch<WebPickerEvent>
  constraints: DateConstraints
  today: CalendarDate
}) {
  const { year, month } = state.visible

  const minYear = constraints.min?.year ?? today.year - 50
  const maxYear = constraints.max?.year ?? today.year + 50
  const fromYear = Math.min(minYear, year) - (constraints.min ? 1 : 0)
  const toYear = Math.max(maxYear, year) + (constraints.max ? 1 : 0)

  const years: number[] = []
  for (let y = fromYear; y <= toYear; y++) {
    years.push(y)
  }

  return (
    <div className="flex items-center justify-between gap-1">
      <ArrowButton
        direction="previous"
        label="Previous month"
        disabled={!canShowMonth(state.visible, -1, constraints)}
        onClick={() => dispatch({ type: "showMonth", offset: -1 })}
      />
      <div
        className="flex flex-1 items-center justify-center gap-1 sm:flex-initial sm:gap-1.5"
        aria-live="polite"
      >
        <Select
          modal={false}
          aria-label="Month"
          value={String(month)}
          onValueChange={(val) =>
            dispatch({ type: "setMonth", month: Number(val) })
          }
          className="w-full flex-1 sm:w-auto sm:flex-initial"
          triggerClassName="h-9 w-full min-w-[88px] sm:min-w-[115px] px-2 sm:px-2.5 text-body-14 font-medium border-border/80 bg-surface hover:border-text-muted/40 shadow-none"
          popupClassName="min-w-36 max-h-56"
          renderValue={(val) => (val ? MONTH_NAMES[Number(val) - 1] : "")}
        >
          {MONTH_NAMES.map((name, index) => {
            const m = index + 1
            const disabled = isMonthDisabled({ year, month: m }, constraints)
            return (
              <SelectOption
                key={name}
                value={String(m)}
                label={name}
                disabled={disabled}
              >
                <Typography as="span" variant="body-14">
                  {name}
                </Typography>
              </SelectOption>
            )
          })}
        </Select>
        <Select
          modal={false}
          aria-label="Year"
          value={String(year)}
          onValueChange={(val) =>
            dispatch({ type: "setYear", year: Number(val) })
          }
          className="w-full flex-1 sm:w-auto sm:flex-initial"
          triggerClassName="h-9 w-full min-w-[72px] sm:min-w-[80px] px-2 sm:px-2.5 text-body-14 font-medium border-border/80 bg-surface hover:border-text-muted/40 shadow-none"
          popupClassName="min-w-28 max-h-56"
          renderValue={(val) => val ?? ""}
        >
          {years.map((y) => {
            const disabled = isYearDisabled(y, constraints)
            return (
              <SelectOption
                key={y}
                value={String(y)}
                label={String(y)}
                disabled={disabled}
              >
                <Typography as="span" variant="body-14">
                  {y}
                </Typography>
              </SelectOption>
            )
          })}
        </Select>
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
}: {
  state: PickerState
  dispatch: React.Dispatch<WebPickerEvent>
  constraints: DateConstraints
  today: CalendarDate
  weekStartsOn: WeekStart
}) {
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
}: {
  cell: MonthCell
  state: PickerState
  dispatch: React.Dispatch<WebPickerEvent>
  constraints: DateConstraints
  today: CalendarDate
}) {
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
        "mx-auto flex h-11 w-full max-w-12 min-w-0 cursor-pointer items-center justify-center rounded-button outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:min-w-10",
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
