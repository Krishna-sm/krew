"use client"

import {
  WORK_MODE,
  type WeeklyScheduleDayInput,
  type WorkMode,
} from "@krew/contracts-shift"
import { getErrorMessage } from "@krew/infra/api-error"
import { toIsoTime, toShortTime } from "@krew/infra/date"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Checkbox } from "@krew/ui/components/checkbox"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Input } from "@krew/ui/components/input"
import { Skeleton } from "@krew/ui/components/skeleton"
import { Tabs } from "@krew/ui/components/tabs"
import { TimePicker } from "@krew/ui/components/time-picker"
import { toast } from "@krew/ui/components/toast"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

import { useUpdateWeeklyScheduleMutation, useWeeklyScheduleQuery } from "../api"

export interface EmployeeShiftEditFormProps {
  employeeId: string
  onBack: () => void
  formId?: string
  hideHeaderActions?: boolean
  updateMutation?: ReturnType<typeof useUpdateWeeklyScheduleMutation>
  onDirtyChange?: (isDirty: boolean) => void
}

function ShiftEditFormContent({
  employeeId,
  initialDays,
  onBack,
  formId = "shift-edit-form",
  hideHeaderActions = true,
  updateMutation: propUpdateMutation,
  onDirtyChange,
}: {
  employeeId: string
  initialDays: WeeklyScheduleDayInput[]
  onBack: () => void
  formId?: string
  hideHeaderActions?: boolean
  updateMutation?: ReturnType<typeof useUpdateWeeklyScheduleMutation>
  onDirtyChange?: (isDirty: boolean) => void
}) {
  const { t } = useT()
  const fallbackMutation = useUpdateWeeklyScheduleMutation()
  const updateMutation = propUpdateMutation ?? fallbackMutation

  const [days, setDays] = React.useState<WeeklyScheduleDayInput[]>(initialDays)
  const [error, setError] = React.useState<string | null>(null)

  const isDirty = React.useMemo(() => {
    return JSON.stringify(days) !== JSON.stringify(initialDays)
  }, [days, initialDays])

  React.useEffect(() => {
    onDirtyChange?.(isDirty)
  }, [isDirty, onDirtyChange])

  const handleDayChange = (
    dayOfWeek: number,
    patch: Partial<WeeklyScheduleDayInput>
  ) => {
    setDays((prev) =>
      prev.map((d) => (d.dayOfWeek === dayOfWeek ? { ...d, ...patch } : d))
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    for (const d of days) {
      if (d.isWorkingDay && (!d.startTime || !d.endTime)) {
        const dayLabel = t(
          `employee.schedule.weekdays.${d.dayOfWeek}` as "employee.schedule.weekdays.0"
        )
        setError(
          `${dayLabel}: ${t("employee.schedule.startTime")} / ${t("employee.schedule.endTime")}`
        )
        return
      }
    }

    try {
      await updateMutation.mutateAsync({
        id: employeeId,
        input: { days },
      })
      toast.success(t("employee.schedule.weeklyScheduleUpdated"))
      onBack()
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to update weekly schedule"))
    }
  }

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="space-y-4 rounded-card border border-border bg-surface p-4 sm:p-6">
        {error && (
          <div className="rounded-card border border-status-rejected-bg bg-status-rejected-bg/20 p-3 text-caption-12 text-status-rejected">
            {error}
          </div>
        )}

        <div className="divide-y divide-border">
          {days.map((day) => {
            const dayLabel = t(
              `employee.schedule.weekdays.${day.dayOfWeek}` as "employee.schedule.weekdays.0"
            )

            return (
              <div key={day.dayOfWeek} className="space-y-3 py-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={day.isWorkingDay}
                      onCheckedChange={(checked) =>
                        handleDayChange(day.dayOfWeek, {
                          isWorkingDay: Boolean(checked),
                        })
                      }
                      aria-label={dayLabel}
                    />
                    <Typography
                      as="span"
                      variant="body-14-medium"
                      color="text"
                      className="min-w-28"
                    >
                      {dayLabel}
                    </Typography>
                  </div>

                  {day.isWorkingDay ? (
                    <div className="w-full sm:w-auto">
                      <Tabs
                        variant="switcher"
                        value={day.workMode}
                        onValueChange={(val) =>
                          handleDayChange(day.dayOfWeek, {
                            workMode: val as WorkMode,
                          })
                        }
                        className="w-full sm:w-auto"
                      >
                        <Tabs.List
                          aria-label={t("employee.schedule.workMode")}
                          className="flex w-full sm:w-auto"
                        >
                          <Tabs.Tab
                            value={WORK_MODE.IN_OFFICE}
                            className="flex-1 sm:flex-initial"
                          >
                            {t("employee.schedule.inOffice")}
                          </Tabs.Tab>
                          <Tabs.Tab
                            value={WORK_MODE.REMOTE_WFH}
                            className="flex-1 sm:flex-initial"
                          >
                            <Icon name="House" size="sm" />
                            {t("employee.schedule.remoteWfh")}
                          </Tabs.Tab>
                        </Tabs.List>
                      </Tabs>
                    </div>
                  ) : (
                    <Typography
                      as="span"
                      variant="caption-12"
                      color="text-muted"
                      className="pl-8 sm:pl-0"
                    >
                      {t("employee.schedule.weekOff")}
                    </Typography>
                  )}
                </div>

                {day.isWorkingDay && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:pl-8">
                    <Field>
                      <Field.Label required>
                        {t("employee.schedule.startTime")}
                      </Field.Label>
                      <TimePicker
                        value={
                          day.startTime ? toShortTime(day.startTime) : null
                        }
                        onValueChange={(val) =>
                          handleDayChange(day.dayOfWeek, {
                            startTime: val ? toIsoTime(val) : null,
                          })
                        }
                        placeholder={t("employee.schedule.startTime")}
                        aria-label={`${dayLabel} ${t("employee.schedule.startTime")}`}
                      />
                    </Field>
                    <Field>
                      <Field.Label required>
                        {t("employee.schedule.endTime")}
                      </Field.Label>
                      <TimePicker
                        value={day.endTime ? toShortTime(day.endTime) : null}
                        onValueChange={(val) =>
                          handleDayChange(day.dayOfWeek, {
                            endTime: val ? toIsoTime(val) : null,
                          })
                        }
                        placeholder={t("employee.schedule.endTime")}
                        aria-label={`${dayLabel} ${t("employee.schedule.endTime")}`}
                      />
                    </Field>
                    <Field>
                      <Field.Label optional>
                        {t("employee.schedule.graceMinutes")}
                      </Field.Label>
                      <Input
                        type="number"
                        min={0}
                        max={120}
                        value={day.graceMinutes ?? ""}
                        placeholder="15"
                        onChange={(e) =>
                          handleDayChange(day.dayOfWeek, {
                            graceMinutes: e.target.value
                              ? parseInt(e.target.value, 10)
                              : 0,
                          })
                        }
                      />
                    </Field>
                  </div>
                )}

                {day.dayOfWeek === 6 && (
                  <div className="flex items-center gap-2 pt-1 sm:pl-8">
                    <Checkbox
                      checked={
                        day.alternateSaturdaysOff?.includes(2) &&
                        day.alternateSaturdaysOff?.includes(4)
                      }
                      onCheckedChange={(checked) =>
                        handleDayChange(6, {
                          alternateSaturdaysOff: checked ? [2, 4] : [],
                        })
                      }
                      aria-label={t("employee.schedule.alternateSaturdaysOff")}
                    />
                    <Typography
                      as="span"
                      variant="caption-12"
                      color="text-muted"
                    >
                      {t("employee.schedule.alternateSaturdaysOff")}
                    </Typography>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {!hideHeaderActions && (
        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={onBack}>
            {t("common.actions.cancel")}
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={updateMutation.isPending}
            disabled={updateMutation.isPending}
          >
            {t("common.actions.save")}
          </Button>
        </div>
      )}
    </form>
  )
}

export function EmployeeShiftEditForm({
  employeeId,
  onBack,
  formId = "shift-edit-form",
  hideHeaderActions = true,
  updateMutation,
  onDirtyChange,
}: EmployeeShiftEditFormProps) {
  const scheduleQuery = useWeeklyScheduleQuery(employeeId)

  if (scheduleQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }

  const days = scheduleQuery.data ?? []

  return (
    <ShiftEditFormContent
      key={employeeId}
      employeeId={employeeId}
      initialDays={days}
      onBack={onBack}
      formId={formId}
      hideHeaderActions={hideHeaderActions}
      updateMutation={updateMutation}
      onDirtyChange={onDirtyChange}
    />
  )
}
