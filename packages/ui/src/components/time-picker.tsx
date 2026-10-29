"use client"

import {
  assertTimeRange,
  clampToRange,
  formatDisplayTime,
  formatTime,
  fromWheelTime,
  hourValueText,
  isTimeInRange,
  MERIDIEMS,
  minuteOptions,
  minuteValueText,
  parseTimeOrThrow,
  pickerStartTime,
  toWheelTime,
  WHEEL_HOURS,
  wrapIndex,
  type ClockTime,
  type Meridiem,
  type TimeRange,
  type WheelTime,
} from "@krew/ui-shared/time"
import * as React from "react"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { useField } from "./field"
import { Icon } from "./icon"
import { Modal } from "./modal"
import { Typography } from "./typography"

export interface TimePickerProps {
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string) => void
  minuteStep?: number
  min?: string
  max?: string
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  title?: string
  id?: string
  className?: string
  "aria-label"?: string
}

const VISIBLE_NEIGHBORS = 2
const HOUR_PAGE = 3
const MINUTE_PAGE = 10
const WHEEL_DELTA_PER_ROW = 40
const WHEEL_LINE_HEIGHT = 16
const TAP_SLOP = 6
const MOMENTUM_MS = 120
const MAX_MOMENTUM_ROWS = 10
const FLICK_WINDOW_MS = 100
const TYPEAHEAD_MS = 1000

const pad = (value: number) => String(value).padStart(2, "0")

function parseTimeProp(name: string, value: string | null | undefined) {
  if (value === null || value === undefined) return null
  return parseTimeOrThrow(value, name)
}

export function TimePicker({
  value,
  defaultValue = null,
  onValueChange,
  minuteStep = 1,
  min,
  max,
  placeholder = "Select a time",
  disabled,
  invalid,
  title = "Time",
  id,
  className,
  "aria-label": ariaLabel,
}: TimePickerProps) {
  const field = useField()
  const valueId = React.useId()
  const [open, setOpen] = React.useState(false)
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)

  const selected = parseTimeProp(
    "value",
    value === undefined ? uncontrolledValue : value
  )
  const range: TimeRange = {
    min: parseTimeProp("min", min),
    max: parseTimeProp("max", max),
  }
  assertTimeRange(range)
  const minutes = minuteOptions(minuteStep)

  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const displayText = selected ? formatDisplayTime(selected) : placeholder

  const save = (time: ClockTime) => {
    const formatted = formatTime(time)
    if (value === undefined) setUncontrolledValue(formatted)
    onValueChange?.(formatted)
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
        <Icon name="Clock" size="sm" color="text-muted" />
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
        <TimePickerPanel
          start={pickerStartTime(selected, range, minuteStep)}
          range={range}
          minuteStep={minuteStep}
          minutes={minutes}
          label={title}
          onSave={save}
        />
      </Modal.Content>
    </Modal>
  )
}

interface PanelProps {
  start: ClockTime
  range: TimeRange
  minuteStep: number
  minutes: readonly number[]
  label: string
  onSave: (time: ClockTime) => void
}

function TimePickerPanel({
  start,
  range,
  minuteStep,
  minutes,
  label,
  onSave,
}: PanelProps) {
  const [draft, setDraft] = React.useState(() => toWheelTime(start))

  const inRange = (wheel: WheelTime) =>
    isTimeInRange(fromWheelTime(wheel), range)
  const hasMinuteInRange = (wheel: Omit<WheelTime, "minute">) =>
    minutes.some((minute) => inRange({ ...wheel, minute }))

  const change = (patch: Partial<WheelTime>) =>
    setDraft((current) =>
      toWheelTime(
        clampToRange(fromWheelTime({ ...current, ...patch }), range, minuteStep)
      )
    )

  return (
    <>
      <Modal.Body>
        <div
          role="group"
          aria-label={label}
          className="relative flex items-center justify-center gap-1 py-2"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-1/2 h-11 -translate-y-1/2 rounded-button bg-bg"
          />
          <WheelColumn
            label="Hour"
            options={WHEEL_HOURS}
            value={draft.hour}
            loop
            pageSize={HOUR_PAGE}
            format={pad}
            valueNow={(hour) => hour}
            valueText={hourValueText}
            match={(typed) =>
              WHEEL_HOURS.find((hour) => hour === toDigits(typed))
            }
            isDisabled={(hour) => !hasMinuteInRange({ ...draft, hour })}
            onValueChange={(hour) => change({ hour })}
          />
          <Typography
            as="span"
            aria-hidden
            variant="heading-20"
            color="text"
            className="relative"
          >
            :
          </Typography>
          <WheelColumn
            label="Minute"
            options={minutes}
            value={draft.minute}
            loop
            pageSize={Math.max(1, Math.round(MINUTE_PAGE / minuteStep))}
            format={pad}
            valueNow={(minute) => minute}
            valueText={minuteValueText}
            match={(typed) => {
              const minute = toDigits(typed)
              if (minute === undefined || minute > 59) return undefined
              return minute - (minute % minuteStep)
            }}
            isDisabled={(minute) => !inRange({ ...draft, minute })}
            onValueChange={(minute) => change({ minute })}
          />
          <WheelColumn
            label="AM/PM"
            options={MERIDIEMS}
            value={draft.meridiem}
            loop={false}
            pageSize={1}
            format={(meridiem) => meridiem}
            valueNow={(meridiem) => MERIDIEMS.indexOf(meridiem)}
            valueText={(meridiem) => meridiem}
            match={(typed) =>
              MERIDIEMS.find(
                (meridiem) =>
                  meridiem[0]?.toLowerCase() === typed.at(-1)?.toLowerCase()
              )
            }
            isDisabled={(meridiem) =>
              !WHEEL_HOURS.some((hour) => hasMinuteInRange({ hour, meridiem }))
            }
            onValueChange={(meridiem: Meridiem) => change({ meridiem })}
          />
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button className="w-full" onClick={() => onSave(fromWheelTime(draft))}>
          Save
        </Button>
      </Modal.Footer>
    </>
  )
}

function toDigits(typed: string) {
  return /^\d{1,2}$/.test(typed) ? Number(typed) : undefined
}

interface WheelColumnProps<T extends string | number> {
  label: string
  options: readonly T[]
  value: T
  loop: boolean
  pageSize: number
  format: (option: T) => string
  valueNow: (option: T) => number
  valueText: (option: T) => string
  match: (typed: string) => T | undefined
  isDisabled: (option: T) => boolean
  onValueChange: (option: T) => void
}

interface Drag {
  pointerId: number
  startY: number
  startIndex: number
  steps: number
  lastY: number
  lastTime: number
  velocity: number
  dragging: boolean
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function WheelColumn<T extends string | number>({
  label,
  options,
  value,
  loop,
  pageSize,
  format,
  valueNow,
  valueText,
  match,
  isDisabled,
  onValueChange,
}: WheelColumnProps<T>) {
  const columnRef = React.useRef<HTMLDivElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const dragRef = React.useRef<Drag | null>(null)
  const pendingShift = React.useRef<{ from: number; glide: boolean } | null>(
    null
  )
  const wheelDelta = React.useRef(0)
  const typed = React.useRef({ text: "", at: 0 })
  const [dragIndex, setDragIndex] = React.useState<number | null>(null)

  const count = options.length
  const valueIndex = options.indexOf(value)
  const centerIndex = dragIndex ?? valueIndex
  const neighbors = loop
    ? Math.min(VISIBLE_NEIGHBORS, Math.floor((count - 1) / 2))
    : VISIBLE_NEIGHBORS

  const indexAt = (from: number, steps: number) =>
    loop ? wrapIndex(from + steps, count) : from + steps
  const reachableSteps = (from: number, steps: number) =>
    loop ? steps : Math.min(count - 1, Math.max(0, from + steps)) - from
  const enabledSteps = (from: number, steps: number) => {
    const reachable = reachableSteps(from, steps)
    const direction = Math.sign(reachable)
    for (let step = reachable; step !== 0; step -= direction) {
      const option = options[indexAt(from, step)]
      if (option !== undefined && !isDisabled(option)) return step
    }
    return 0
  }

  const rowHeight = () =>
    listRef.current?.querySelector<HTMLElement>("[data-offset]")
      ?.offsetHeight ?? 0

  const shift = (from: number, glide: boolean) => {
    const list = listRef.current
    if (!list) return
    list.style.transition = "none"
    list.style.transform = from === 0 ? "" : `translateY(${from}px)`
    if (!glide) return
    void list.offsetHeight
    list.style.transition = ""
    list.style.transform = ""
  }

  React.useLayoutEffect(() => {
    const pending = pendingShift.current
    if (!pending) return
    pendingShift.current = null
    shift(pending.from, pending.glide)
  })

  const commit = (steps: number, distance: number) => {
    const option = steps === 0 ? undefined : options[indexAt(valueIndex, steps)]
    const limit = neighbors * rowHeight()
    const glideFrom = Math.max(-limit, Math.min(limit, distance))
    if (option === undefined && dragIndex === null) {
      shift(glideFrom, true)
      return
    }
    pendingShift.current = { from: glideFrom, glide: true }
    setDragIndex(null)
    if (option !== undefined) onValueChange(option)
  }

  const stepBy = (steps: number) => {
    const allowed = enabledSteps(valueIndex, steps)
    if (allowed !== 0) commit(allowed, allowed * rowHeight())
  }

  const jumpTo = (option: T | undefined) => {
    if (option === undefined || isDisabled(option)) return
    const distance = options.indexOf(option) - valueIndex
    const forward = wrapIndex(distance, count)
    const steps = !loop
      ? distance
      : forward > count / 2
        ? forward - count
        : forward
    if (steps !== 0) commit(steps, steps * rowHeight())
  }

  const firstEnabled = (indexes: number[]) =>
    indexes
      .map((index) => options[index])
      .find((o) => o !== undefined && !isDisabled(o))

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const indexes = options.map((_, index) => index)
    const moves: Record<string, () => void> = {
      ArrowUp: () => stepBy(1),
      ArrowDown: () => stepBy(-1),
      PageUp: () => stepBy(pageSize),
      PageDown: () => stepBy(-pageSize),
      Home: () => jumpTo(firstEnabled(indexes)),
      End: () => jumpTo(firstEnabled(indexes.reverse())),
    }
    const move = moves[event.key]
    if (move) {
      event.preventDefault()
      move()
      return
    }
    if (
      event.key.length !== 1 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return
    event.preventDefault()
    const continuing = event.timeStamp - typed.current.at < TYPEAHEAD_MS
    let text = (continuing ? typed.current.text : "") + event.key
    let option = match(text)
    if (option === undefined && text.length > 1) {
      text = event.key
      option = match(text)
    }
    typed.current = { text, at: event.timeStamp }
    jumpTo(option)
  }

  const stepByRef = React.useRef(stepBy)
  stepByRef.current = stepBy

  React.useEffect(() => {
    const column = columnRef.current
    if (!column) return
    // React registers wheel listeners as passive, so preventDefault there cannot
    // stop the Modal body from scrolling: https://github.com/facebook/react/issues/14856
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const delta =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? event.deltaY * WHEEL_LINE_HEIGHT
          : event.deltaY
      wheelDelta.current += delta
      const rows = Math.trunc(wheelDelta.current / WHEEL_DELTA_PER_ROW)
      if (rows === 0) return
      wheelDelta.current -= rows * WHEEL_DELTA_PER_ROW
      stepByRef.current(rows)
    }
    column.addEventListener("wheel", onWheel, { passive: false })
    return () => column.removeEventListener("wheel", onWheel)
  }, [])

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startIndex: valueIndex,
      steps: 0,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
      dragging: false,
    }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const height = rowHeight()
    if (!drag || drag.pointerId !== event.pointerId || height === 0) return
    const distance = event.clientY - drag.startY
    if (!drag.dragging) {
      if (Math.abs(distance) < TAP_SLOP) return
      drag.dragging = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    const elapsed = event.timeStamp - drag.lastTime
    if (elapsed > 0) drag.velocity = (event.clientY - drag.lastY) / elapsed
    drag.lastY = event.clientY
    drag.lastTime = event.timeStamp

    const steps = reachableSteps(
      drag.startIndex,
      Math.round(-distance / height)
    )
    const residual = Math.max(
      -height,
      Math.min(height, distance + steps * height)
    )
    const index = indexAt(drag.startIndex, steps)
    if (index === centerIndex) {
      drag.steps = steps
      shift(residual, false)
      return
    }
    drag.steps = steps
    pendingShift.current = { from: residual, glide: false }
    setDragIndex(index)
  }

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag || drag.pointerId !== event.pointerId || !drag.dragging) return
    const height = rowHeight()
    const residual = Math.max(
      -height,
      Math.min(height, event.clientY - drag.startY + drag.steps * height)
    )
    const flicked = event.timeStamp - drag.lastTime < FLICK_WINDOW_MS
    const momentum =
      !flicked || prefersReducedMotion()
        ? 0
        : Math.max(
            -MAX_MOMENTUM_ROWS,
            Math.min(
              MAX_MOMENTUM_ROWS,
              Math.round((-drag.velocity * MOMENTUM_MS) / height)
            )
          )
    const total = enabledSteps(drag.startIndex, drag.steps + momentum)
    commit(total, residual + (total - drag.steps) * height)
  }

  const rows = []
  for (let offset = -neighbors; offset <= neighbors; offset++) {
    const index = loop
      ? wrapIndex(centerIndex + offset, count)
      : centerIndex + offset
    const option = options[index]
    rows.push({ offset, option })
  }

  return (
    <div
      ref={columnRef}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={valueNow(value)}
      aria-valuetext={valueText(value)}
      aria-valuemin={Math.min(...options.map(valueNow))}
      aria-valuemax={Math.max(...options.map(valueNow))}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative flex h-55 w-16 cursor-grab touch-none items-center justify-center overflow-hidden rounded-button outline-none select-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <div
        ref={listRef}
        aria-hidden
        className="flex flex-col duration-200 ease-out motion-safe:transition-transform"
      >
        {rows.map(({ offset, option }) => {
          if (option === undefined) {
            return <div key={offset} data-offset={offset} className="h-11" />
          }
          const disabled = isDisabled(option)
          return (
            <div
              key={offset}
              data-offset={offset}
              data-option={format(option)}
              aria-disabled={disabled || undefined}
              onClick={() => {
                if (offset !== 0) jumpTo(option)
              }}
              className={cn(
                "flex h-11 items-center justify-center",
                disabled
                  ? "cursor-not-allowed line-through opacity-50"
                  : "cursor-pointer"
              )}
            >
              <Typography
                as="span"
                variant="heading-20"
                color={offset === 0 ? "text" : "text-muted"}
                className="tabular-nums"
              >
                {format(option)}
              </Typography>
            </div>
          )
        })}
      </div>
    </div>
  )
}
