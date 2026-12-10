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

import { apiClient, apiResponse, type ApiClient } from "@/lib/api"

export function createCalendarApi(client: ApiClient = apiClient) {
  return {
    async getWorkCalendarPolicy(): Promise<WorkCalendarPolicy> {
      return apiResponse<WorkCalendarPolicy>(
        client.api["work-calendar-policy"].$get(),
        "fetch work calendar policy"
      )
    },

    async updateWorkCalendarPolicy(
      input: UpdateWorkCalendarPolicyInput
    ): Promise<WorkCalendarPolicy> {
      return apiResponse<WorkCalendarPolicy>(
        client.api["work-calendar-policy"].$put({
          json: input,
        }),
        "update work calendar policy"
      )
    },

    async listCalendars(
      query?: Partial<ListHolidayCalendarsQuery>
    ): Promise<HolidayCalendar[]> {
      return apiResponse<HolidayCalendar[]>(
        client.api["holiday-calendars"].$get({
          query: {
            year: query?.year !== undefined ? String(query.year) : undefined,
          },
        }),
        "fetch holiday calendars"
      )
    },

    async createCalendar(
      input: CreateHolidayCalendarInput
    ): Promise<HolidayCalendar> {
      return apiResponse<HolidayCalendar>(
        client.api["holiday-calendars"].$post({
          json: input,
        }),
        "create holiday calendar"
      )
    },

    async listHolidays(
      calendarId: string,
      query?: Partial<ListHolidaysQuery>
    ): Promise<HolidayResponse[]> {
      return apiResponse<HolidayResponse[]>(
        client.api["holiday-calendars"][":id"].holidays.$get({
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

    async cloneHolidaysFromYear(
      targetCalendarId: string,
      sourceYear: number
    ): Promise<CloneHolidaysResponse> {
      return apiResponse<CloneHolidaysResponse>(
        client.api["holiday-calendars"][":id"]["clone-from"][
          ":sourceYear"
        ].$post({
          param: { id: targetCalendarId, sourceYear: String(sourceYear) },
        }),
        "clone holidays"
      )
    },

    async createHoliday(input: CreateHolidayInput): Promise<HolidayResponse> {
      return apiResponse<HolidayResponse>(
        client.api.holidays.$post({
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
        client.api.holidays[":id"].$patch({
          param: { id },
          json: input,
        }),
        "update holiday"
      )
    },

    async deleteHoliday(id: string): Promise<DeleteHolidayResponse> {
      return apiResponse<DeleteHolidayResponse>(
        client.api.holidays[":id"].$delete({
          param: { id },
        }),
        "delete holiday"
      )
    },
  }
}

export function useCalendarApi() {
  return React.useMemo(() => createCalendarApi(apiClient), [])
}
