import type {
  HolidayCalendar,
  HolidayResponse,
  RestrictedHolidayPoolResponse,
  RestrictedHolidaySelectionResponse,
  UpcomingHoliday,
} from "@krew/contracts-holiday"
import type { ResolvedDaySchedule } from "@krew/contracts-shift"
import type { YearMonthString } from "@krew/infra/date"

import { apiClient, apiResponse } from "@/lib/api-client"

export const holidayApi = {
  async getUpcomingHolidays(limit = 5): Promise<UpcomingHoliday[]> {
    return apiResponse<UpcomingHoliday[]>(
      apiClient.api.holidays.upcoming.$get({
        query: { limit: String(limit) },
      }),
      "fetch upcoming holidays"
    )
  },

  async listCalendars(year?: number): Promise<HolidayCalendar[]> {
    return apiResponse<HolidayCalendar[]>(
      apiClient.api["holiday-calendars"].$get({
        query: {
          year: year !== undefined ? String(year) : undefined,
        },
      }),
      "fetch holiday calendars"
    )
  },

  async listHolidaysByCalendar(calendarId: string): Promise<HolidayResponse[]> {
    return apiResponse<HolidayResponse[]>(
      apiClient.api["holiday-calendars"][":id"].holidays.$get({
        param: { id: calendarId },
        query: {},
      }),
      "fetch holidays"
    )
  },

  async getRestrictedPool(
    year?: number
  ): Promise<RestrictedHolidayPoolResponse> {
    return apiResponse<RestrictedHolidayPoolResponse>(
      apiClient.api.holidays["restricted-pool"].$get({
        query: {
          year: year !== undefined ? String(year) : undefined,
        },
      }),
      "fetch restricted holiday pool"
    )
  },

  async selectRestrictedHoliday(
    holidayId: string
  ): Promise<RestrictedHolidaySelectionResponse> {
    return apiResponse<RestrictedHolidaySelectionResponse>(
      apiClient.api.holidays["restricted-selection"].$post({
        json: { holidayId },
      }),
      "select restricted holiday"
    )
  },

  async deselectRestrictedHoliday(
    holidayId: string
  ): Promise<RestrictedHolidaySelectionResponse> {
    return apiResponse<RestrictedHolidaySelectionResponse>(
      apiClient.api.holidays["restricted-selection"][":holidayId"].$delete({
        param: { holidayId },
      }),
      "deselect restricted holiday"
    )
  },

  async getEmployeeMonthCalendar(
    userId: string,
    month: YearMonthString
  ): Promise<ResolvedDaySchedule[]> {
    return apiResponse<ResolvedDaySchedule[]>(
      apiClient.api.shifts[":id"].calendar.$get({
        param: { id: userId },
        query: { month },
      }),
      "fetch employee calendar"
    )
  },
}
