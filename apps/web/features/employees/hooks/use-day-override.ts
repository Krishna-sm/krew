"use client"

import {
  dayOverrideFormMessages,
  dayOverrideFormSchema,
  SCHEDULE_TYPE,
  type DayOverrideFormValues,
  type DayOverrideInput,
  type ResolvedDaySchedule,
} from "@krew/contracts-shift"
import { applyApiFormError } from "@krew/infra/api-error"
import { formatDisplayDate, toIsoDate, toIsoTime } from "@krew/infra/date"
import { createZodResolver } from "@krew/infra/forms"
import * as React from "react"
import { useForm, useWatch } from "react-hook-form"

import { useDeleteDayOverrideMutation, useSetDayOverrideMutation } from "../api"

export function mapDayOverrideFormToInput(
  date: string,
  data: DayOverrideFormValues
): DayOverrideInput {
  return {
    date: toIsoDate(date),
    isOff: data.scheduleType === SCHEDULE_TYPE.WEEK_OFF,
    overrideWorkMode:
      data.scheduleType === SCHEDULE_TYPE.WORKING_DAY
        ? data.workMode
        : undefined,
    overrideStartTime:
      data.scheduleType === SCHEDULE_TYPE.WORKING_DAY && data.startTime
        ? toIsoTime(data.startTime)
        : undefined,
    overrideEndTime:
      data.scheduleType === SCHEDULE_TYPE.WORKING_DAY && data.endTime
        ? toIsoTime(data.endTime)
        : undefined,
    reason: data.reason.trim(),
  }
}

export interface UseDayOverrideOptions {
  employeeId: string
  day: ResolvedDaySchedule | null
  onSuccess?: () => void
}

export function useDayOverride({
  employeeId,
  day,
  onSuccess,
}: UseDayOverrideOptions) {
  const setOverrideMutation = useSetDayOverrideMutation()
  const deleteOverrideMutation = useDeleteDayOverrideMutation()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const form = useForm<DayOverrideFormValues>({
    resolver: createZodResolver(dayOverrideFormSchema, dayOverrideFormMessages),
    defaultValues: {
      scheduleType:
        day?.dayType === SCHEDULE_TYPE.WEEK_OFF
          ? SCHEDULE_TYPE.WEEK_OFF
          : SCHEDULE_TYPE.WORKING_DAY,
      workMode: day?.workMode,
      startTime: day?.startTime ? day.startTime.slice(0, 5) : "",
      endTime: day?.endTime ? day.endTime.slice(0, 5) : "",
      reason: day?.overrideReason ?? "",
    },
  })

  const scheduleType = useWatch({
    control: form.control,
    name: "scheduleType",
  })

  const saveOverride = async (data: DayOverrideFormValues) => {
    if (!day) return
    setServerError(null)

    try {
      await setOverrideMutation.mutateAsync({
        id: employeeId,
        input: mapDayOverrideFormToInput(day.date, data),
      })
      onSuccess?.()
    } catch (err: unknown) {
      applyApiFormError(err, {
        setError: form.setError,
        setServerError,
        action: "save day override",
      })
    }
  }

  const revertOverride = async () => {
    if (!day) return
    setServerError(null)

    try {
      await deleteOverrideMutation.mutateAsync({
        id: employeeId,
        date: day.date,
      })
      onSuccess?.()
    } catch (err: unknown) {
      applyApiFormError(err, {
        setError: form.setError,
        setServerError,
        action: "revert day override",
      })
    }
  }

  const formattedDate = React.useMemo(() => {
    if (!day) return ""
    return formatDisplayDate(day.date)
  }, [day])

  return {
    form,
    scheduleType,
    serverError,
    setServerError,
    saveOverride,
    revertOverride,
    isSaving: setOverrideMutation.isPending,
    isReverting: deleteOverrideMutation.isPending,
    formattedDate,
  }
}
