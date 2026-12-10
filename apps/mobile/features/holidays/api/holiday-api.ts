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

import {
  apiClient,
  apiResponse,
  rpcInitOptions,
  type ApiClient,
  type ApiRequestOptions,
} from "@/lib/api-client"

export function createHolidayApi(client: ApiClient = apiClient) {
  return {
    async getUpcomingHolidays(
      limit = 5,
      options?: ApiRequestOptions
    ): Promise<UpcomingHoliday[]> {
      return apiResponse<UpcomingHoliday[]>(
        client.api.holidays.upcoming.$get(
          {
            query: { limit: String(limit) },
          },
          ...rpcInitOptions(options)
        ),
        "fetch upcoming holidays"
      )
    },

    async listCalendars(
      year?: number,
      options?: ApiRequestOptions
    ): Promise<HolidayCalendar[]> {
      return apiResponse<HolidayCalendar[]>(
        client.api["holiday-calendars"].$get(
          {
            query: {
              year: year !== undefined ? String(year) : undefined,
            },
          },
          ...rpcInitOptions(options)
        ),
        "fetch holiday calendars"
      )
    },

    async createCalendar(
      input: CreateHolidayCalendarInput,
      options?: ApiRequestOptions
    ): Promise<HolidayCalendar> {
      return apiResponse<HolidayCalendar>(
        client.api["holiday-calendars"].$post(
          {
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "create holiday calendar"
      )
    },

    async listHolidaysByCalendar(
      calendarId: string,
      query?: Partial<ListHolidaysQuery>,
      options?: ApiRequestOptions
    ): Promise<HolidayResponse[]> {
      return apiResponse<HolidayResponse[]>(
        client.api["holiday-calendars"][":id"].holidays.$get(
          {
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
          },
          ...rpcInitOptions(options)
        ),
        "fetch holidays"
      )
    },

    async createHoliday(
      input: CreateHolidayInput,
      options?: ApiRequestOptions
    ): Promise<HolidayResponse> {
      return apiResponse<HolidayResponse>(
        client.api.holidays.$post(
          {
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "create holiday"
      )
    },

    async updateHoliday(
      id: string,
      input: UpdateHolidayInput,
      options?: ApiRequestOptions
    ): Promise<HolidayResponse> {
      return apiResponse<HolidayResponse>(
        client.api.holidays[":id"].$patch(
          {
            param: { id },
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "update holiday"
      )
    },

    async deleteHoliday(
      id: string,
      options?: ApiRequestOptions
    ): Promise<DeleteHolidayResponse> {
      return apiResponse<DeleteHolidayResponse>(
        client.api.holidays[":id"].$delete(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        "delete holiday"
      )
    },

    async getRestrictedPool(
      year?: number,
      options?: ApiRequestOptions
    ): Promise<RestrictedHolidayPoolResponse> {
      return apiResponse<RestrictedHolidayPoolResponse>(
        client.api.holidays["restricted-pool"].$get(
          {
            query: {
              year: year !== undefined ? String(year) : undefined,
            },
          },
          ...rpcInitOptions(options)
        ),
        "fetch restricted holiday pool"
      )
    },

    async selectRestrictedHoliday(
      holidayId: string,
      options?: ApiRequestOptions
    ): Promise<RestrictedHolidaySelectionResponse> {
      return apiResponse<RestrictedHolidaySelectionResponse>(
        client.api.holidays["restricted-selection"].$post(
          {
            json: { holidayId },
          },
          ...rpcInitOptions(options)
        ),
        "select restricted holiday"
      )
    },

    async deselectRestrictedHoliday(
      holidayId: string,
      options?: ApiRequestOptions
    ): Promise<RestrictedHolidaySelectionResponse> {
      return apiResponse<RestrictedHolidaySelectionResponse>(
        client.api.holidays["restricted-selection"][":holidayId"].$delete(
          {
            param: { holidayId },
          },
          ...rpcInitOptions(options)
        ),
        "deselect restricted holiday"
      )
    },

    async getEmployeeMonthCalendar(
      userId: string,
      month: YearMonthString,
      options?: ApiRequestOptions
    ): Promise<ResolvedDaySchedule[]> {
      return apiResponse<ResolvedDaySchedule[]>(
        client.api.shifts[":id"].calendar.$get(
          {
            param: { id: userId },
            query: { month },
          },
          ...rpcInitOptions(options)
        ),
        "fetch employee calendar"
      )
    },
  }
}

export type HolidayApi = ReturnType<typeof createHolidayApi>
export const holidayApi = createHolidayApi()
