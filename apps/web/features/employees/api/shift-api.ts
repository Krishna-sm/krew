import type {
  BulkScheduleUpdateInput,
  DayOverrideInput,
  ResolvedDaySchedule,
  WeeklyScheduleDayInput,
  WeeklyScheduleInput,
} from "@krew/contracts-shift"

import {
  apiClient,
  apiResponse,
  rpcInitOptions,
  type ApiClient,
  type ApiRequestOptions,
} from "@/lib/api"

export function createShiftApi(client: ApiClient = apiClient) {
  return {
    async getWeeklySchedule(
      employeeId: string,
      options?: ApiRequestOptions
    ): Promise<WeeklyScheduleDayInput[]> {
      return apiResponse<WeeklyScheduleDayInput[]>(
        client.api.employees[":id"].schedule.$get(
          {
            param: { id: employeeId },
          },
          ...rpcInitOptions(options)
        ),
        `get weekly schedule for employee ${employeeId}`
      )
    },

    async updateWeeklySchedule(
      employeeId: string,
      input: WeeklyScheduleInput,
      options?: ApiRequestOptions
    ): Promise<WeeklyScheduleDayInput[]> {
      return apiResponse<WeeklyScheduleDayInput[]>(
        client.api.employees[":id"].schedule.$put(
          {
            param: { id: employeeId },
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        `update weekly schedule for employee ${employeeId}`
      )
    },

    async getEmployeeCalendar(
      employeeId: string,
      month: string,
      options?: ApiRequestOptions
    ): Promise<ResolvedDaySchedule[]> {
      return apiResponse<ResolvedDaySchedule[]>(
        client.api.employees[":id"].calendar.$get(
          {
            param: { id: employeeId },
            query: { month },
          },
          ...rpcInitOptions(options)
        ),
        `get calendar for employee ${employeeId} month ${month}`
      )
    },

    async setDayOverride(
      employeeId: string,
      input: DayOverrideInput,
      options?: ApiRequestOptions
    ): Promise<unknown> {
      return apiResponse<unknown>(
        client.api.employees[":id"]["calendar-overrides"].$post(
          {
            param: { id: employeeId },
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        `set day override for employee ${employeeId} date ${input.date}`
      )
    },

    async deleteDayOverride(
      employeeId: string,
      date: string,
      options?: ApiRequestOptions
    ): Promise<{ success: true }> {
      return apiResponse<{ success: true }>(
        client.api.employees[":id"]["calendar-overrides"][":date"].$delete(
          {
            param: { id: employeeId, date },
          },
          ...rpcInitOptions(options)
        ),
        `delete day override for employee ${employeeId} date ${date}`
      )
    },

    async bulkUpdateSchedules(
      input: BulkScheduleUpdateInput,
      options?: ApiRequestOptions
    ): Promise<{ updatedCount: number }> {
      return apiResponse<{ updatedCount: number }>(
        client.api.employees["bulk-schedule-update"].$post(
          {
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "bulk update schedules"
      )
    },
  }
}

export const shiftApi = createShiftApi()
