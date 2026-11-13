"use client"

import {
  bulkScheduleUpdateFormMessages,
  bulkScheduleUpdateFormSchema,
  SCHEDULE_UPDATE_TYPE,
  type BulkScheduleUpdateFormValues,
  type BulkScheduleUpdateInput,
  type DayOfWeek,
  type WorkMode,
} from "@krew/contracts-shift"
import { applyApiFormError } from "@krew/infra/api-error"
import { toIsoTime } from "@krew/infra/date"
import { createZodResolver } from "@krew/infra/forms"
import * as React from "react"
import { useForm, useWatch } from "react-hook-form"

import { useBulkUpdateSchedulesMutation } from "../api"

export function mapBulkScheduleFormToInput(
  userIds: string[],
  data: BulkScheduleUpdateFormValues
): BulkScheduleUpdateInput {
  if (data.updateType === SCHEDULE_UPDATE_TYPE.TIMING) {
    return {
      userIds,
      timing: {
        startTime: toIsoTime(data.startTime!),
        endTime: toIsoTime(data.endTime!),
        graceMinutes: data.graceMinutes,
      },
    }
  }
  return {
    userIds,
    workModeUpdate: {
      dayOfWeek: data.selectedDay as DayOfWeek,
      workMode: data.selectedWorkMode as WorkMode,
    },
  }
}

export interface UseBulkScheduleUpdateOptions {
  selectedUserIds: string[]
  onSuccess?: () => void
}

export function useBulkScheduleUpdate({
  selectedUserIds,
  onSuccess,
}: UseBulkScheduleUpdateOptions) {
  const bulkMutation = useBulkUpdateSchedulesMutation()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const form = useForm<BulkScheduleUpdateFormValues>({
    resolver: createZodResolver(
      bulkScheduleUpdateFormSchema,
      bulkScheduleUpdateFormMessages
    ),
    defaultValues: {
      updateType: SCHEDULE_UPDATE_TYPE.TIMING,
      startTime: "",
      endTime: "",
      graceMinutes: undefined,
      selectedDay: undefined,
      selectedWorkMode: undefined,
    },
  })

  const updateType = useWatch({
    control: form.control,
    name: "updateType",
  })

  const submitBulkUpdate = async (data: BulkScheduleUpdateFormValues) => {
    setServerError(null)
    try {
      await bulkMutation.mutateAsync(
        mapBulkScheduleFormToInput(selectedUserIds, data)
      )
      onSuccess?.()
    } catch (err: unknown) {
      applyApiFormError(err, {
        setError: form.setError,
        setServerError,
        action: "bulk update schedules",
      })
    }
  }

  const resetForm = () => {
    setServerError(null)
    form.reset({
      updateType: SCHEDULE_UPDATE_TYPE.TIMING,
      startTime: "",
      endTime: "",
      graceMinutes: undefined,
      selectedDay: undefined,
      selectedWorkMode: undefined,
    })
    form.clearErrors()
  }

  return {
    form,
    updateType,
    serverError,
    setServerError,
    submitBulkUpdate,
    resetForm,
    isSubmitting: bulkMutation.isPending,
  }
}
