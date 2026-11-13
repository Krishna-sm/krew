import { SCHEDULE_UPDATE_TYPE, WORK_MODE } from "@krew/contracts-shift"
import { describe, expect, it } from "vitest"

import { mapBulkScheduleFormToInput } from "./use-bulk-schedule-update"

describe("mapBulkScheduleFormToInput", () => {
  it("formats timing update with normalized time strings", () => {
    const input = mapBulkScheduleFormToInput(["user-1", "user-2"], {
      updateType: SCHEDULE_UPDATE_TYPE.TIMING,
      startTime: "09:00",
      endTime: "18:00",
      graceMinutes: 20,
    })

    expect(input).toEqual({
      userIds: ["user-1", "user-2"],
      timing: {
        startTime: "09:00:00",
        endTime: "18:00:00",
        graceMinutes: 20,
      },
    })
  })

  it("formats work mode update for specific weekday", () => {
    const input = mapBulkScheduleFormToInput(["user-1"], {
      updateType: SCHEDULE_UPDATE_TYPE.WORK_MODE,
      selectedDay: 3,
      selectedWorkMode: WORK_MODE.REMOTE_WFH,
    })

    expect(input).toEqual({
      userIds: ["user-1"],
      workModeUpdate: {
        dayOfWeek: 3,
        workMode: WORK_MODE.REMOTE_WFH,
      },
    })
  })
})
