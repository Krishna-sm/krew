import type {
  CloneHolidaysResponse,
  CreateHolidayCalendarInput,
  CreateHolidayInput,
  DeleteHolidayResponse,
  HolidayCalendar,
  HolidayResponse,
  ListHolidayCalendarsQuery,
  ListHolidaysQuery,
  UpdateHolidayInput,
  UpdateWorkCalendarPolicyInput,
  WorkCalendarPolicy,
} from "@krew/contracts-holiday"
import * as React from "react"

import {
  apiClient,
  apiResponse,
  rpcInitOptions,
  type ApiClient,
  type ApiRequestOptions,
} from "@/lib/api"

export function createCalendarApi(client: ApiClient = apiClient) {
  return {
    async getWorkCalendarPolicy(
      options?: ApiRequestOptions
    ): Promise<WorkCalendarPolicy> {
      return apiResponse<WorkCalendarPolicy>(
        options?.signal
          ? client.api["work-calendar-policy"].$get(undefined, {
              init: { signal: options.signal },
            })
          : client.api["work-calendar-policy"].$get(),
        "fetch work calendar policy"
      )
    },

    async updateWorkCalendarPolicy(
      input: UpdateWorkCalendarPolicyInput,
      options?: ApiRequestOptions
    ): Promise<WorkCalendarPolicy> {
      return apiResponse<WorkCalendarPolicy>(
        client.api["work-calendar-policy"].$put(
          {
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "update work calendar policy"
      )
    },

    async listCalendars(
      query?: Partial<ListHolidayCalendarsQuery>,
      options?: ApiRequestOptions
    ): Promise<HolidayCalendar[]> {
      return apiResponse<HolidayCalendar[]>(
        client.api["holiday-calendars"].$get(
          {
            query: {
              year: query?.year !== undefined ? String(query.year) : undefined,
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

    async listHolidays(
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

    async cloneHolidaysFromYear(
      targetCalendarId: string,
      sourceYear: number,
      options?: ApiRequestOptions
    ): Promise<CloneHolidaysResponse> {
      return apiResponse<CloneHolidaysResponse>(
        client.api["holiday-calendars"][":id"]["clone-from"][
          ":sourceYear"
        ].$post(
          {
            param: { id: targetCalendarId, sourceYear: String(sourceYear) },
          },
          ...rpcInitOptions(options)
        ),
        "clone holidays"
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
  }
}

export function useCalendarApi() {
  return React.useMemo(() => createCalendarApi(apiClient), [])
}
