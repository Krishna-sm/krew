import type {
  CreateHolidayCalendarInput,
  CreateHolidayInput,
  ListHolidayCalendarsQuery,
  ListHolidaysQuery,
  UpdateHolidayInput,
  UpdateWorkCalendarPolicyInput,
} from "@krew/contracts-holiday"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { useCalendarApi } from "./calendar-api"

export const calendarKeys = {
  all: ["calendar"] as const,
  policy: () => [...calendarKeys.all, "policy"] as const,
  calendars: (query?: Partial<ListHolidayCalendarsQuery>) =>
    [...calendarKeys.all, "calendars", query ?? {}] as const,
  holidays: (calendarId: string, query?: Partial<ListHolidaysQuery>) =>
    [...calendarKeys.all, "holidays", calendarId, query ?? {}] as const,
}

export function useWorkCalendarPolicyQuery() {
  const api = useCalendarApi()
  return useQuery({
    queryKey: calendarKeys.policy(),
    queryFn: ({ signal }) => api.getWorkCalendarPolicy({ signal }),
  })
}

export function useUpdateWorkCalendarPolicyMutation() {
  const api = useCalendarApi()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateWorkCalendarPolicyInput) =>
      api.updateWorkCalendarPolicy(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: calendarKeys.all })
    },
  })
}

export function useHolidayCalendarsQuery(
  query?: Partial<ListHolidayCalendarsQuery>
) {
  const api = useCalendarApi()
  return useQuery({
    queryKey: calendarKeys.calendars(query),
    queryFn: ({ signal }) => api.listCalendars(query, { signal }),
  })
}

export function useCreateHolidayCalendarMutation() {
  const api = useCalendarApi()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateHolidayCalendarInput) =>
      api.createCalendar(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: calendarKeys.all })
    },
  })
}

export function useHolidaysByCalendarQuery(
  calendarId: string | undefined,
  query?: Partial<ListHolidaysQuery>
) {
  const api = useCalendarApi()
  return useQuery({
    queryKey: calendarKeys.holidays(calendarId ?? "", query),
    queryFn: ({ signal }) => api.listHolidays(calendarId!, query, { signal }),
    enabled: Boolean(calendarId),
  })
}

export function useCreateHolidayMutation() {
  const api = useCalendarApi()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateHolidayInput) => api.createHoliday(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: calendarKeys.all })
    },
  })
}

export function useUpdateHolidayMutation() {
  const api = useCalendarApi()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateHolidayInput }) =>
      api.updateHoliday(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: calendarKeys.all })
    },
  })
}

export function useDeleteHolidayMutation() {
  const api = useCalendarApi()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.deleteHoliday(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: calendarKeys.all })
    },
  })
}

export function useCloneHolidaysMutation() {
  const api = useCalendarApi()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      targetCalendarId,
      sourceYear,
    }: {
      targetCalendarId: string
      sourceYear: number
    }) => api.cloneHolidaysFromYear(targetCalendarId, sourceYear),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: calendarKeys.all })
    },
  })
}
