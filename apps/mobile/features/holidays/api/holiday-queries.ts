import type {
  CreateHolidayCalendarInput,
  CreateHolidayInput,
  ListHolidaysQuery,
  UpdateHolidayInput,
} from "@krew/contracts-holiday"
import {
  extractYearMonth,
  localToday,
  type YearMonthString,
} from "@krew/infra/date"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { holidayApi } from "./holiday-api"

export const mobileHolidayKeys = {
  all: ["mobile-holidays"] as const,
  upcoming: (limit: number) =>
    [...mobileHolidayKeys.all, "upcoming", limit] as const,
  calendars: (year?: number) =>
    [...mobileHolidayKeys.all, "calendars", year ?? "all"] as const,
  list: (calendarId: string, query?: Partial<ListHolidaysQuery>) =>
    [...mobileHolidayKeys.all, "list", calendarId, query ?? {}] as const,
  restrictedPool: (year?: number) =>
    [...mobileHolidayKeys.all, "restricted", year ?? "current"] as const,
  todaySchedule: (userId: string, month: YearMonthString) =>
    [...mobileHolidayKeys.all, "today", userId, month] as const,
}

export function useUpcomingHolidaysQuery(limit = 5, enabled = true) {
  return useQuery({
    queryKey: mobileHolidayKeys.upcoming(limit),
    queryFn: ({ signal }) => holidayApi.getUpcomingHolidays(limit, { signal }),
    enabled,
  })
}

export function useHolidayCalendarsQuery(year?: number) {
  return useQuery({
    queryKey: mobileHolidayKeys.calendars(year),
    queryFn: ({ signal }) => holidayApi.listCalendars(year, { signal }),
  })
}

export function useHolidaysByCalendarQuery(
  calendarId?: string,
  query?: Partial<ListHolidaysQuery>
) {
  return useQuery({
    queryKey: mobileHolidayKeys.list(calendarId ?? "", query),
    queryFn: ({ signal }) =>
      holidayApi.listHolidaysByCalendar(calendarId!, query, { signal }),
    enabled: Boolean(calendarId),
  })
}

export function useRestrictedHolidayPoolQuery(year?: number) {
  return useQuery({
    queryKey: mobileHolidayKeys.restrictedPool(year),
    queryFn: ({ signal }) => holidayApi.getRestrictedPool(year, { signal }),
  })
}

export function useToggleRestrictedHolidayMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      holidayId,
      selected,
    }: {
      holidayId: string
      selected: boolean
    }) =>
      selected
        ? holidayApi.deselectRestrictedHoliday(holidayId)
        : holidayApi.selectRestrictedHoliday(holidayId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: mobileHolidayKeys.all })
    },
  })
}

export function useCreateHolidayCalendarMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateHolidayCalendarInput) =>
      holidayApi.createCalendar(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: mobileHolidayKeys.all })
    },
  })
}

export function useCreateHolidayMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateHolidayInput) => holidayApi.createHoliday(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: mobileHolidayKeys.all })
    },
  })
}

export function useUpdateHolidayMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateHolidayInput }) =>
      holidayApi.updateHoliday(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: mobileHolidayKeys.all })
    },
  })
}

export function useDeleteHolidayMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => holidayApi.deleteHoliday(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: mobileHolidayKeys.all })
    },
  })
}

export function useTodayScheduleQuery(userId?: string) {
  const today = localToday()
  const month = extractYearMonth(today)
  return useQuery({
    queryKey: mobileHolidayKeys.todaySchedule(userId ?? "", month),
    queryFn: async ({ signal }) => {
      const days = await holidayApi.getEmployeeMonthCalendar(userId!, month, {
        signal,
      })
      return days.find((d) => d.date === today) ?? null
    },
    enabled: Boolean(userId),
  })
}
