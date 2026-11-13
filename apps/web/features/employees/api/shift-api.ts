import type {
  BulkScheduleUpdateInput,
  DayOverrideInput,
  ResolvedDaySchedule,
  WeeklyScheduleDayInput,
  WeeklyScheduleInput,
} from "@krew/contracts-shift"

import { apiClient, apiResponse, type ApiClient } from "@/lib/api"

export function createShiftApi(client: ApiClient = apiClient) {
  return {
    async getWeeklySchedule(
      employeeId: string
    ): Promise<WeeklyScheduleDayInput[]> {
      return apiResponse<WeeklyScheduleDayInput[]>(
        client.api.employees[":id"].schedule.$get({
          param: { id: employeeId },
        }),
        `get weekly schedule for employee ${employeeId}`
      )
    },

    async updateWeeklySchedule(
      employeeId: string,
      input: WeeklyScheduleInput
    ): Promise<WeeklyScheduleDayInput[]> {
      return apiResponse<WeeklyScheduleDayInput[]>(
        client.api.employees[":id"].schedule.$put({
          param: { id: employeeId },
          json: input,
        }),
        `update weekly schedule for employee ${employeeId}`
      )
    },

    async getEmployeeCalendar(
      employeeId: string,
      month: string
    ): Promise<ResolvedDaySchedule[]> {
      return apiResponse<ResolvedDaySchedule[]>(
        client.api.employees[":id"].calendar.$get({
          param: { id: employeeId },
          query: { month },
        }),
        `get calendar for employee ${employeeId} month ${month}`
      )
    },

    async setDayOverride(
      employeeId: string,
      input: DayOverrideInput
    ): Promise<unknown> {
      return apiResponse<unknown>(
        client.api.employees[":id"]["calendar-overrides"].$post({
          param: { id: employeeId },
          json: input,
        }),
        `set day override for employee ${employeeId} date ${input.date}`
      )
    },

    async deleteDayOverride(
      employeeId: string,
      date: string
    ): Promise<{ success: true }> {
      return apiResponse<{ success: true }>(
        client.api.employees[":id"]["calendar-overrides"][":date"].$delete({
          param: { id: employeeId, date },
        }),
        `delete day override for employee ${employeeId} date ${date}`
      )
    },

    async bulkUpdateSchedules(
      input: BulkScheduleUpdateInput
    ): Promise<{ updatedCount: number }> {
      return apiResponse<{ updatedCount: number }>(
        client.api.employees["bulk-schedule-update"].$post({
          json: input,
        }),
        "bulk update schedules"
      )
    },
  }
}

export const shiftApi = createShiftApi()
