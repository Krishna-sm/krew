import { describe, expect, it } from "vitest"
import {
  assertTimeRange,
  clampToRange,
  formatDisplayTime,
  formatTime,
  fromWheelTime,
  hourValueText,
  isTimeInRange,
  minuteOptions,
  minuteValueText,
  parseTime,
  parseTimeOrThrow,
  pickerStartTime,
  snapToStep,
  toWheelTime,
  wrapIndex,
} from "./time"

const t = (value: string) => parseTimeOrThrow(value, "value")

describe("parseTime", () => {
  it("reads 24-hour HH:mm", () => {
    expect(parseTime("00:00")).toEqual({ hours: 0, minutes: 0 })
    expect(parseTime("23:59")).toEqual({ hours: 23, minutes: 59 })
  })

  it("rejects anything else", () => {
    for (const value of ["24:00", "12:60", "9:30", "09:30 AM", "", "0930"]) {
      expect(parseTime(value)).toBeNull()
    }
  })

  it("throws with the prop name and value when asked to", () => {
    expect(() => parseTimeOrThrow("9:30", "min")).toThrow(
      'TimePicker: min "9:30" is not a 24-hour HH:mm time'
    )
  })

  it("round-trips through formatTime", () => {
    expect(formatTime(t("07:05"))).toBe("07:05")
  })
})

describe("12-hour wheels", () => {
  it.each([
    ["00:00", { hour: 12, minute: 0, meridiem: "AM" }, "12:00 AM"],
    ["00:30", { hour: 12, minute: 30, meridiem: "AM" }, "12:30 AM"],
    ["09:30", { hour: 9, minute: 30, meridiem: "AM" }, "09:30 AM"],
    ["12:00", { hour: 12, minute: 0, meridiem: "PM" }, "12:00 PM"],
    ["13:45", { hour: 1, minute: 45, meridiem: "PM" }, "01:45 PM"],
    ["23:59", { hour: 11, minute: 59, meridiem: "PM" }, "11:59 PM"],
  ] as const)("%s ↔ %o shows %s", (value, wheel, display) => {
    expect(toWheelTime(t(value))).toEqual(wheel)
    expect(fromWheelTime(wheel)).toEqual(t(value))
    expect(formatDisplayTime(t(value))).toBe(display)
  })
})

describe("minute steps", () => {
  it("lists the minutes for a step", () => {
    expect(minuteOptions(1)).toHaveLength(60)
    expect(minuteOptions(15)).toEqual([0, 15, 30, 45])
  })

  it("rejects a step that does not divide 60", () => {
    for (const step of [0, 7, 1.5, 61]) {
      expect(() => minuteOptions(step)).toThrow("minuteStep")
    }
  })

  it("snaps down to the step", () => {
    expect(snapToStep(t("09:37"), 15)).toEqual(t("09:30"))
    expect(snapToStep(t("09:59"), 5)).toEqual(t("09:55"))
  })
})

describe("min/max window", () => {
  const range = { min: t("09:00"), max: t("18:00") }

  it("includes both ends", () => {
    expect(isTimeInRange(t("09:00"), range)).toBe(true)
    expect(isTimeInRange(t("18:00"), range)).toBe(true)
    expect(isTimeInRange(t("08:59"), range)).toBe(false)
    expect(isTimeInRange(t("18:01"), range)).toBe(false)
  })

  it("treats a missing bound as open", () => {
    expect(isTimeInRange(t("00:00"), {})).toBe(true)
  })

  it("clamps to the nearest allowed time on the step", () => {
    expect(clampToRange(t("07:00"), range, 1)).toEqual(t("09:00"))
    expect(clampToRange(t("20:00"), range, 1)).toEqual(t("18:00"))
    expect(clampToRange(t("07:00"), { min: t("09:10") }, 15)).toEqual(
      t("09:15")
    )
    expect(clampToRange(t("20:00"), { max: t("17:50") }, 15)).toEqual(
      t("17:45")
    )
  })

  it("rejects a min after max", () => {
    expect(() => assertTimeRange({ min: t("18:00"), max: t("09:00") })).toThrow(
      "TimePicker: min 18:00 is after max 09:00"
    )
  })
})

describe("pickerStartTime", () => {
  it("starts at the value, snapped to the step", () => {
    expect(pickerStartTime(t("10:07"), {}, 5)).toEqual(t("10:05"))
  })

  it("starts at 09:00 with no value, inside the window", () => {
    expect(pickerStartTime(null, {}, 1)).toEqual(t("09:00"))
    expect(pickerStartTime(null, { min: t("13:00") }, 1)).toEqual(t("13:00"))
  })
})

describe("wheel helpers", () => {
  it("wraps an index so 59 → 00 loops", () => {
    expect(wrapIndex(60, 60)).toBe(0)
    expect(wrapIndex(-1, 60)).toBe(59)
  })

  it("names each column value for screen readers", () => {
    expect(hourValueText(9)).toBe("9 hours")
    expect(hourValueText(1)).toBe("1 hour")
    expect(minuteValueText(30)).toBe("30 minutes")
    expect(minuteValueText(1)).toBe("1 minute")
  })
})
