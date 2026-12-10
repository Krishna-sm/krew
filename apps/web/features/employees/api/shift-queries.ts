import type {
  BulkScheduleUpdateInput,
  DayOverrideInput,
  WeeklyScheduleInput,
} from "@krew/contracts-shift"
import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { shiftApi } from "./shift-api"

export const shiftKeys = {
  all: ["shifts"] as const,
  schedule: (id: string) => [...shiftKeys.all, "schedule", id] as const,
  calendar: (id: string, month: string) =>
    [...shiftKeys.all, "calendar", id, month] as const,
}

export function weeklyScheduleQuery(id: string) {
  return queryOptions({
    queryKey: shiftKeys.schedule(id),
    queryFn: ({ signal }) => shiftApi.getWeeklySchedule(id, { signal }),
    enabled: Boolean(id),
  })
}

export function useWeeklyScheduleQuery(id: string) {
  return useQuery(weeklyScheduleQuery(id))
}

export function employeeCalendarQuery(id: string, month: string) {
  return queryOptions({
    queryKey: shiftKeys.calendar(id, month),
    queryFn: ({ signal }) =>
      shiftApi.getEmployeeCalendar(id, month, { signal }),
    enabled: Boolean(id && month),
  })
}

export function useEmployeeCalendarQuery(id: string, month: string) {
  return useQuery(employeeCalendarQuery(id, month))
}

export function useUpdateWeeklyScheduleMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: WeeklyScheduleInput }) =>
      shiftApi.updateWeeklySchedule(id, input),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: shiftKeys.schedule(id) })
      queryClient.invalidateQueries({
        queryKey: [...shiftKeys.all, "calendar", id],
      })
    },
  })
}

export function useSetDayOverrideMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: DayOverrideInput }) =>
      shiftApi.setDayOverride(id, input),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({
        queryKey: [...shiftKeys.all, "calendar", id],
      })
    },
  })
}

export function useDeleteDayOverrideMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, date }: { id: string; date: string }) =>
      shiftApi.deleteDayOverride(id, date),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({
        queryKey: [...shiftKeys.all, "calendar", id],
      })
    },
  })
}

export function useBulkUpdateSchedulesMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: BulkScheduleUpdateInput) =>
      shiftApi.bulkUpdateSchedules(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: shiftKeys.all })
    },
  })
}
