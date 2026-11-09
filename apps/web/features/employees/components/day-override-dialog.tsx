"use client"

import {
  dayOverrideFormMessages,
  dayOverrideFormSchema,
  SCHEDULE_TYPE,
  WORK_MODE,
  type DayOverrideFormValues,
  type ResolvedDaySchedule,
} from "@krew/contracts-shift"
import { createZodResolver } from "@krew/infra/forms"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Modal } from "@krew/ui/components/modal"
import { Tabs } from "@krew/ui/components/tabs"
import { Textarea } from "@krew/ui/components/textarea"
import { TimePicker } from "@krew/ui/components/time-picker"
import * as React from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { useDeleteDayOverrideMutation, useSetDayOverrideMutation } from "../api"

export interface DayOverrideDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employeeId: string
  day: ResolvedDaySchedule | null
}

function DayOverrideDialogForm({
  employeeId,
  day,
  onClose,
}: {
  employeeId: string
  day: ResolvedDaySchedule
  onClose: () => void
}) {
  const { t } = useT()
  const setOverrideMutation = useSetDayOverrideMutation()
  const deleteOverrideMutation = useDeleteDayOverrideMutation()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    clearErrors,
    formState: { errors },
  } = useForm<DayOverrideFormValues>({
    resolver: createZodResolver(dayOverrideFormSchema, dayOverrideFormMessages),
    defaultValues: {
      scheduleType:
        day.dayType === SCHEDULE_TYPE.WEEK_OFF
          ? SCHEDULE_TYPE.WEEK_OFF
          : SCHEDULE_TYPE.WORKING_DAY,
      workMode: day.workMode,
      startTime: day.startTime ? day.startTime.slice(0, 5) : "",
      endTime: day.endTime ? day.endTime.slice(0, 5) : "",
      reason: day.overrideReason ?? "",
    },
  })

  const scheduleType = useWatch({ control, name: "scheduleType" })

  const handleSave = async (data: DayOverrideFormValues) => {
    setServerError(null)

    try {
      await setOverrideMutation.mutateAsync({
        id: employeeId,
        input: {
          date: day.date,
          isOff: data.scheduleType === SCHEDULE_TYPE.WEEK_OFF,
          overrideWorkMode:
            data.scheduleType === SCHEDULE_TYPE.WORKING_DAY
              ? data.workMode
              : undefined,
          overrideStartTime:
            data.scheduleType === SCHEDULE_TYPE.WORKING_DAY && data.startTime
              ? `${data.startTime.slice(0, 5)}:00`
              : undefined,
          overrideEndTime:
            data.scheduleType === SCHEDULE_TYPE.WORKING_DAY && data.endTime
              ? `${data.endTime.slice(0, 5)}:00`
              : undefined,
          reason: data.reason.trim(),
        },
      })
      onClose()
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Failed to set day override"
      )
    }
  }

  const handleRevert = async () => {
    try {
      await deleteOverrideMutation.mutateAsync({
        id: employeeId,
        date: day.date,
      })
      onClose()
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Failed to revert override"
      )
    }
  }

  const formattedDate = new Date(`${day.date}T00:00:00Z`).toLocaleDateString(
    undefined,
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  )

  return (
    <>
      <Modal.Header>
        <div className="flex items-center gap-2">
          <Modal.Title>{formattedDate}</Modal.Title>
          {day.isOverridden && (
            <Badge variant="warning">
              <Badge.Label>{t("employee.schedule.customOverride")}</Badge.Label>
            </Badge>
          )}
        </div>
        <Modal.Description>
          {t("employee.schedule.dayOverrideDescription")}
        </Modal.Description>
        <Modal.CloseButton />
      </Modal.Header>

      <form onSubmit={handleSubmit(handleSave)} noValidate>
        <Modal.Body className="space-y-4">
          {serverError && (
            <div className="rounded-card border border-status-rejected-bg bg-status-rejected-bg/20 p-3 text-caption-12 text-status-rejected">
              {serverError}
            </div>
          )}

          <Field invalid={Boolean(errors.scheduleType)}>
            <Field.Label required>
              {t("employee.schedule.scheduleType")}
            </Field.Label>
            <Controller
              control={control}
              name="scheduleType"
              render={({ field }) => (
                <Tabs
                  variant="switcher"
                  value={field.value}
                  onValueChange={(val) => {
                    field.onChange(val)
                    clearErrors()
                    setServerError(null)
                  }}
                  className="w-full"
                >
                  <Tabs.List className="w-full flex">
                    <Tabs.Tab
                      value={SCHEDULE_TYPE.WORKING_DAY}
                      className="flex-1"
                    >
                      {t("employee.schedule.workingDay")}
                    </Tabs.Tab>
                    <Tabs.Tab value={SCHEDULE_TYPE.WEEK_OFF} className="flex-1">
                      {t("employee.schedule.weekOff")}
                    </Tabs.Tab>
                  </Tabs.List>
                </Tabs>
              )}
            />
            {errors.scheduleType && (
              <Field.Error>{errors.scheduleType.message}</Field.Error>
            )}
          </Field>

          {scheduleType === SCHEDULE_TYPE.WORKING_DAY && (
            <>
              <Field invalid={Boolean(errors.workMode)}>
                <Field.Label required>
                  {t("employee.schedule.workMode")}
                </Field.Label>
                <Controller
                  control={control}
                  name="workMode"
                  render={({ field }) => (
                    <Tabs
                      variant="switcher"
                      value={field.value}
                      onValueChange={(val) => {
                        field.onChange(val)
                        clearErrors("workMode")
                        setServerError(null)
                      }}
                      className="w-full"
                    >
                      <Tabs.List className="w-full flex">
                        <Tabs.Tab
                          value={WORK_MODE.IN_OFFICE}
                          className="flex-1"
                        >
                          {t("employee.schedule.inOffice")}
                        </Tabs.Tab>
                        <Tabs.Tab
                          value={WORK_MODE.REMOTE_WFH}
                          className="flex-1"
                        >
                          <Icon name="House" size="sm" />
                          {t("employee.schedule.remoteWfh")}
                        </Tabs.Tab>
                      </Tabs.List>
                    </Tabs>
                  )}
                />
                {errors.workMode && (
                  <Field.Error>{errors.workMode.message}</Field.Error>
                )}
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Controller
                  control={control}
                  name="startTime"
                  render={({ field }) => (
                    <Field invalid={Boolean(errors.startTime)}>
                      <Field.Label required>
                        {t("employee.schedule.startTime")}
                      </Field.Label>
                      <TimePicker
                        value={field.value ? field.value.slice(0, 5) : null}
                        onValueChange={(val) => {
                          field.onChange(val ? `${val}:00` : "")
                          clearErrors("startTime")
                          setServerError(null)
                        }}
                        placeholder={t("employee.schedule.startTime")}
                      />
                      {errors.startTime && (
                        <Field.Error>{errors.startTime.message}</Field.Error>
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={control}
                  name="endTime"
                  render={({ field }) => (
                    <Field invalid={Boolean(errors.endTime)}>
                      <Field.Label required>
                        {t("employee.schedule.endTime")}
                      </Field.Label>
                      <TimePicker
                        value={field.value ? field.value.slice(0, 5) : null}
                        onValueChange={(val) => {
                          field.onChange(val ? `${val}:00` : "")
                          clearErrors("endTime")
                          setServerError(null)
                        }}
                        placeholder={t("employee.schedule.endTime")}
                      />
                      {errors.endTime && (
                        <Field.Error>{errors.endTime.message}</Field.Error>
                      )}
                    </Field>
                  )}
                />
              </div>
            </>
          )}

          <Field invalid={Boolean(errors.reason)}>
            <Field.Label htmlFor="override-reason" required>
              {t("employee.schedule.reason")}
            </Field.Label>
            <Textarea
              id="override-reason"
              rows={3}
              placeholder={t("employee.schedule.reasonPlaceholder")}
              maxLength={500}
              showCount
              {...register("reason", {
                onChange: () => {
                  clearErrors("reason")
                  setServerError(null)
                },
              })}
            />
            {errors.reason && (
              <Field.Error>{errors.reason.message}</Field.Error>
            )}
          </Field>
        </Modal.Body>

        <Modal.Footer className="flex flex-col-reverse sm:flex-row items-center justify-between gap-2">
          {day.isOverridden ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleRevert}
              disabled={
                deleteOverrideMutation.isPending ||
                setOverrideMutation.isPending
              }
              className="w-full sm:w-auto"
            >
              {t("common.actions.restore")}
            </Button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              disabled={setOverrideMutation.isPending}
              className="w-full sm:w-auto"
            >
              {t("common.actions.cancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={setOverrideMutation.isPending}
              disabled={setOverrideMutation.isPending}
              className="w-full sm:w-auto"
            >
              {t("common.actions.save")}
            </Button>
          </div>
        </Modal.Footer>
      </form>
    </>
  )
}

export function DayOverrideDialog({
  open,
  onOpenChange,
  employeeId,
  day,
}: DayOverrideDialogProps) {
  if (!day) return null

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <Modal.Backdrop />
      <Modal.Content className="max-w-md">
        <DayOverrideDialogForm
          key={day.date}
          employeeId={employeeId}
          day={day}
          onClose={() => onOpenChange(false)}
        />
      </Modal.Content>
    </Modal>
  )
}
