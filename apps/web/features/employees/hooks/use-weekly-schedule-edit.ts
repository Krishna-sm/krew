"use client"

import type {
  DayOfWeek,
  WeeklyScheduleDayInput,
  WorkMode,
} from "@krew/contracts-shift"
import { getErrorMessage } from "@krew/infra/api-error"
import { createTime, toIsoTime } from "@krew/infra/date"
import * as React from "react"

import { useUpdateWeeklyScheduleMutation } from "../api"

export interface UseWeeklyScheduleEditOptions {
  employeeId: string
  initialSchedule?: {
    days: WeeklyScheduleDayInput[]
  }
  onSuccess?: () => void
}

export function useWeeklyScheduleEdit({
  employeeId,
  initialSchedule,
  onSuccess,
}: UseWeeklyScheduleEditOptions) {
  const updateMutation = useUpdateWeeklyScheduleMutation()
  const [error, setError] = React.useState<string | null>(null)

  const [days, setDays] = React.useState<WeeklyScheduleDayInput[]>(() => {
    if (initialSchedule?.days && initialSchedule.days.length === 7) {
      return initialSchedule.days.map((d) => ({
        ...d,
        startTime: d.startTime ? toIsoTime(d.startTime) : null,
        endTime: d.endTime ? toIsoTime(d.endTime) : null,
      }))
    }
    return [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
      dayOfWeek: dayOfWeek as DayOfWeek,
      isWorkingDay: dayOfWeek >= 1 && dayOfWeek <= 5,
      workMode: "IN_OFFICE" as WorkMode,
      startTime: dayOfWeek >= 1 && dayOfWeek <= 5 ? createTime(9, 30) : null,
      endTime: dayOfWeek >= 1 && dayOfWeek <= 5 ? createTime(18, 30) : null,
      graceMinutes: 15,
      alternateSaturdaysOff: [],
    }))
  })

  const [hasChanges, setHasChanges] = React.useState(false)

  const handleDayChange = (
    dayOfWeek: number,
    patch: Partial<WeeklyScheduleDayInput>
  ) => {
    setHasChanges(true)
    setError(null)
    setDays((prev) =>
      prev.map((d) => (d.dayOfWeek === dayOfWeek ? { ...d, ...patch } : d))
    )
  }

  const saveWeeklySchedule = async (validateErrorMsg?: string) => {
    setError(null)

    for (const d of days) {
      if (d.isWorkingDay && (!d.startTime || !d.endTime)) {
        setError(
          validateErrorMsg ||
            "Start time and end time are required for working days."
        )
        return false
      }
    }

    try {
      await updateMutation.mutateAsync({
        id: employeeId,
        input: { days },
      })
      onSuccess?.()
      return true
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to update weekly schedule"))
      return false
    }
  }

  return {
    days,
    hasChanges,
    error,
    setError,
    handleDayChange,
    saveWeeklySchedule,
    isUpdating: updateMutation.isPending,
  }
}
