import { SCHEDULE_TYPE, WORK_MODE } from "@krew/contracts-shift"
import { describe, expect, it } from "vitest"

import { mapDayOverrideFormToInput } from "./use-day-override"

describe("mapDayOverrideFormToInput", () => {
  it("formats working day input with seconds and work mode", () => {
    const input = mapDayOverrideFormToInput("2026-11-10", {
      scheduleType: SCHEDULE_TYPE.WORKING_DAY,
      workMode: WORK_MODE.REMOTE_WFH,
      startTime: "10:00",
      endTime: "19:00",
      reason: " Working from home for deliveries ",
    })

    expect(input).toEqual({
      date: "2026-11-10",
      isOff: false,
      overrideWorkMode: WORK_MODE.REMOTE_WFH,
      overrideStartTime: "10:00:00",
      overrideEndTime: "19:00:00",
      reason: "Working from home for deliveries",
    })
  })

  it("formats week-off input without work mode or timings", () => {
    const input = mapDayOverrideFormToInput("2026-11-11", {
      scheduleType: SCHEDULE_TYPE.WEEK_OFF,
      workMode: WORK_MODE.IN_OFFICE,
      startTime: "09:30",
      endTime: "18:30",
      reason: " Comp-off approved by manager ",
    })

    expect(input).toEqual({
      date: "2026-11-11",
      isOff: true,
      overrideWorkMode: undefined,
      overrideStartTime: undefined,
      overrideEndTime: undefined,
      reason: "Comp-off approved by manager",
    })
  })
})
