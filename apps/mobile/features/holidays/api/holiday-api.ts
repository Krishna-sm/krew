import type {
  CreateHolidayCalendarInput,
  CreateHolidayInput,
  DeleteHolidayResponse,
  HolidayCalendar,
  HolidayResponse,
  ListHolidaysQuery,
  RestrictedHolidayPoolResponse,
  RestrictedHolidaySelectionResponse,
  UpcomingHoliday,
  UpdateHolidayInput,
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

  async createCalendar(
    input: CreateHolidayCalendarInput
  ): Promise<HolidayCalendar> {
    return apiResponse<HolidayCalendar>(
      apiClient.api["holiday-calendars"].$post({
        json: input,
      }),
      "create holiday calendar"
    )
  },

  async listHolidaysByCalendar(
    calendarId: string,
    query?: Partial<ListHolidaysQuery>
  ): Promise<HolidayResponse[]> {
    return apiResponse<HolidayResponse[]>(
      apiClient.api["holiday-calendars"][":id"].holidays.$get({
        param: { id: calendarId },
        query: {
          year: query?.year !== undefined ? String(query.year) : undefined,
          category: query?.category || undefined,
          optionalOnly:
            query?.optionalOnly !== undefined
              ? String(query.optionalOnly)
              : undefined,
          search: query?.search?.trim() || undefined,
        },
      }),
      "fetch holidays"
    )
  },

  async createHoliday(input: CreateHolidayInput): Promise<HolidayResponse> {
    return apiResponse<HolidayResponse>(
      apiClient.api.holidays.$post({
        json: input,
      }),
      "create holiday"
    )
  },

  async updateHoliday(
    id: string,
    input: UpdateHolidayInput
  ): Promise<HolidayResponse> {
    return apiResponse<HolidayResponse>(
      apiClient.api.holidays[":id"].$patch({
        param: { id },
        json: input,
      }),
      "update holiday"
    )
  },

  async deleteHoliday(id: string): Promise<DeleteHolidayResponse> {
    return apiResponse<DeleteHolidayResponse>(
      apiClient.api.holidays[":id"].$delete({
        param: { id },
      }),
      "delete holiday"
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
