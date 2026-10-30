export interface ClockTime {
  readonly hours: number
  readonly minutes: number
}

export type Meridiem = "AM" | "PM"

export interface WheelTime {
  readonly hour: number
  readonly minute: number
  readonly meridiem: Meridiem
}

export interface TimeRange {
  readonly min?: ClockTime | null
  readonly max?: ClockTime | null
}

const ISO_TIME = /^(\d{2}):(\d{2})$/
const MINUTES_PER_DAY = 24 * 60

export const WHEEL_HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const
export const MERIDIEMS = ["AM", "PM"] as const satisfies readonly Meridiem[]
export const DEFAULT_START_TIME: ClockTime = { hours: 9, minutes: 0 }

const pad = (value: number) => String(value).padStart(2, "0")

export function parseTime(value: string): ClockTime | null {
  const match = ISO_TIME.exec(value)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return { hours, minutes }
}

export function parseTimeProp(
  value: string | null | undefined,
  prop: string
): ClockTime | null {
  if (value === null || value === undefined) return null
  const time = parseTime(value)
  if (!time) {
    throw new Error(
      `TimePicker: ${prop} "${value}" is not a 24-hour HH:mm time`
    )
  }
  return time
}

export function formatTime({ hours, minutes }: ClockTime): string {
  return `${pad(hours)}:${pad(minutes)}`
}

export function toMinutes({ hours, minutes }: ClockTime): number {
  return hours * 60 + minutes
}

function fromMinutes(total: number): ClockTime {
  const wrapped =
    ((total % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY
  return { hours: Math.floor(wrapped / 60), minutes: wrapped % 60 }
}

export function compareTimes(a: ClockTime, b: ClockTime): number {
  return toMinutes(a) - toMinutes(b)
}

export function toWheelTime({ hours, minutes }: ClockTime): WheelTime {
  return {
    hour: hours % 12 === 0 ? 12 : hours % 12,
    minute: minutes,
    meridiem: hours < 12 ? "AM" : "PM",
  }
}

export function fromWheelTime({
  hour,
  minute,
  meridiem,
}: WheelTime): ClockTime {
  return { hours: (hour % 12) + (meridiem === "PM" ? 12 : 0), minutes: minute }
}

export function formatWheelNumber(value: number): string {
  return pad(value)
}

export function formatDisplayTime(time: ClockTime): string {
  const { hour, minute, meridiem } = toWheelTime(time)
  return `${pad(hour)}:${pad(minute)} ${meridiem}`
}

export function assertMinuteStep(step: number): void {
  if (!Number.isInteger(step) || step < 1 || step > 60 || 60 % step !== 0) {
    throw new Error(
      `TimePicker: minuteStep ${step} must be a whole number that divides 60`
    )
  }
}

export function minuteOptions(step: number): number[] {
  assertMinuteStep(step)
  return Array.from({ length: 60 / step }, (_, index) => index * step)
}

export function snapToStep(time: ClockTime, step: number): ClockTime {
  assertMinuteStep(step)
  return { hours: time.hours, minutes: time.minutes - (time.minutes % step) }
}

export function assertTimeRange({ min, max }: TimeRange): void {
  if (min && max && compareTimes(min, max) > 0) {
    throw new Error(
      `TimePicker: min ${formatTime(min)} is after max ${formatTime(max)}`
    )
  }
}

export function isTimeInRange(time: ClockTime, { min, max }: TimeRange) {
  return (
    (!min || compareTimes(time, min) >= 0) &&
    (!max || compareTimes(time, max) <= 0)
  )
}

export function clampToRange(
  time: ClockTime,
  range: TimeRange,
  step: number
): ClockTime {
  const { min, max } = range
  if (min && compareTimes(time, min) < 0) {
    const snapped = snapToStep(min, step)
    return compareTimes(snapped, min) < 0
      ? fromMinutes(toMinutes(snapped) + step)
      : snapped
  }
  if (max && compareTimes(time, max) > 0) return snapToStep(max, step)
  return time
}

export function pickerStartTime(
  value: ClockTime | null,
  range: TimeRange,
  step: number
): ClockTime {
  return clampToRange(
    snapToStep(value ?? DEFAULT_START_TIME, step),
    range,
    step
  )
}

export function wrapIndex(index: number, length: number): number {
  return ((index % length) + length) % length
}

export function hourValueText(hour: number): string {
  return `${hour} ${hour === 1 ? "hour" : "hours"}`
}

export function minuteValueText(minute: number): string {
  return `${minute} ${minute === 1 ? "minute" : "minutes"}`
}

export interface WheelAvailability {
  readonly hour: (hour: number) => boolean
  readonly minute: (minute: number) => boolean
  readonly meridiem: (meridiem: Meridiem) => boolean
}

export function wheelAvailability(
  draft: WheelTime,
  range: TimeRange,
  step: number
): WheelAvailability {
  const minutes = minuteOptions(step)
  const inRange = (wheel: WheelTime) =>
    isTimeInRange(fromWheelTime(wheel), range)
  const hasMinuteInRange = (hour: number, meridiem: Meridiem) =>
    minutes.some((minute) => inRange({ hour, minute, meridiem }))

  return {
    hour: (hour) => hasMinuteInRange(hour, draft.meridiem),
    minute: (minute) => inRange({ ...draft, minute }),
    meridiem: (meridiem) =>
      WHEEL_HOURS.some((hour) => hasMinuteInRange(hour, meridiem)),
  }
}
