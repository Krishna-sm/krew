"use client"

import {
  bulkScheduleUpdateFormMessages,
  bulkScheduleUpdateFormSchema,
  SCHEDULE_UPDATE_TYPE,
  WORK_MODE,
  type BulkScheduleUpdateFormValues,
  type WorkMode,
} from "@krew/contracts-shift"
import { createZodResolver } from "@krew/infra/forms"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Input } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { Select, SelectOption } from "@krew/ui/components/select"
import { Tabs } from "@krew/ui/components/tabs"
import { TimePicker } from "@krew/ui/components/time-picker"
import * as React from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { useBulkUpdateSchedulesMutation } from "../api"

export interface BulkUpdateScheduleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedUserIds: string[]
  onSuccess?: () => void
}

const DAY_OPTIONS = [
  { value: 1, key: "1" },
  { value: 2, key: "2" },
  { value: 3, key: "3" },
  { value: 4, key: "4" },
  { value: 5, key: "5" },
  { value: 6, key: "6" },
  { value: 0, key: "0" },
]

export function BulkUpdateScheduleDialog({
  open,
  onOpenChange,
  selectedUserIds,
  onSuccess,
}: BulkUpdateScheduleDialogProps) {
  const { t } = useT()
  const bulkMutation = useBulkUpdateSchedulesMutation()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm<BulkScheduleUpdateFormValues>({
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

  const updateType = useWatch({ control, name: "updateType" })

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      reset({
        updateType: SCHEDULE_UPDATE_TYPE.TIMING,
        startTime: "",
        endTime: "",
        graceMinutes: undefined,
        selectedDay: undefined,
        selectedWorkMode: undefined,
      })
      setServerError(null)
    }
    onOpenChange(nextOpen)
  }

  const onSubmit = async (data: BulkScheduleUpdateFormValues) => {
    setServerError(null)

    try {
      if (data.updateType === SCHEDULE_UPDATE_TYPE.TIMING) {
        await bulkMutation.mutateAsync({
          userIds: selectedUserIds,
          timing: {
            startTime: `${data.startTime!.slice(0, 5)}:00`,
            endTime: `${data.endTime!.slice(0, 5)}:00`,
            graceMinutes: data.graceMinutes,
          },
        })
      } else {
        await bulkMutation.mutateAsync({
          userIds: selectedUserIds,
          workModeUpdate: {
            dayOfWeek: data.selectedDay!,
            workMode: data.selectedWorkMode as WorkMode,
          },
        })
      }
      handleClose(false)
      onSuccess?.()
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Failed to apply bulk schedule update"
      )
    }
  }

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Backdrop />
      <Modal.Content className="max-w-md">
        <Modal.Header>
          <Modal.Title>{t("employee.schedule.bulkTitle")}</Modal.Title>
          <Modal.Description>
            {t("employee.schedule.bulkDescription", {
              count: selectedUserIds.length,
            })}
          </Modal.Description>
          <Modal.CloseButton />
        </Modal.Header>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Modal.Body className="space-y-4">
            {serverError && (
              <div className="rounded-card border border-status-rejected-bg bg-status-rejected-bg/20 p-3 text-caption-12 text-status-rejected">
                {serverError}
              </div>
            )}

            <Field invalid={Boolean(errors.updateType)}>
              <Field.Label required>
                {t("employee.schedule.updateType")}
              </Field.Label>
              <Controller
                control={control}
                name="updateType"
                render={({ field }) => (
                  <Tabs
                    variant="switcher"
                    value={field.value}
                    onValueChange={(val) => {
                      field.onChange(val as "TIMING" | "WORK_MODE")
                      clearErrors()
                      setServerError(null)
                    }}
                    className="w-full"
                  >
                    <Tabs.List className="w-full flex">
                      <Tabs.Tab
                        value={SCHEDULE_UPDATE_TYPE.TIMING}
                        className="flex-1"
                      >
                        {t("employee.schedule.shiftTimings")}
                      </Tabs.Tab>
                      <Tabs.Tab
                        value={SCHEDULE_UPDATE_TYPE.WORK_MODE}
                        className="flex-1"
                      >
                        {t("employee.schedule.workMode")}
                      </Tabs.Tab>
                    </Tabs.List>
                  </Tabs>
                )}
              />
              {errors.updateType && (
                <Field.Error>{errors.updateType.message}</Field.Error>
              )}
            </Field>

            {updateType === SCHEDULE_UPDATE_TYPE.TIMING ? (
              <>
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

                <Field invalid={Boolean(errors.graceMinutes)}>
                  <Field.Label optional>
                    {t("employee.schedule.graceMinutes")}
                  </Field.Label>
                  <Input
                    type="number"
                    min={0}
                    max={120}
                    placeholder="15"
                    {...register("graceMinutes", {
                      valueAsNumber: true,
                      onChange: () => {
                        clearErrors("graceMinutes")
                        setServerError(null)
                      },
                    })}
                  />
                  {errors.graceMinutes && (
                    <Field.Error>{errors.graceMinutes.message}</Field.Error>
                  )}
                </Field>
              </>
            ) : (
              <>
                <Controller
                  control={control}
                  name="selectedDay"
                  render={({ field }) => (
                    <Field invalid={Boolean(errors.selectedDay)}>
                      <Field.Label required>
                        {t("employee.schedule.targetWeekday")}
                      </Field.Label>
                      <Select
                        value={
                          field.value !== undefined && field.value !== null
                            ? String(field.value)
                            : undefined
                        }
                        onValueChange={(val) => {
                          field.onChange(parseInt(val, 10))
                          clearErrors("selectedDay")
                          setServerError(null)
                        }}
                        placeholder={t("employee.schedule.selectWeekday")}
                      >
                        {DAY_OPTIONS.map((opt) => (
                          <SelectOption
                            key={opt.value}
                            value={String(opt.value)}
                          >
                            {t(
                              `employee.schedule.weekdays.${opt.key}` as "employee.schedule.weekdays.0"
                            )}
                          </SelectOption>
                        ))}
                      </Select>
                      {errors.selectedDay && (
                        <Field.Error>{errors.selectedDay.message}</Field.Error>
                      )}
                    </Field>
                  )}
                />

                <Controller
                  control={control}
                  name="selectedWorkMode"
                  render={({ field }) => (
                    <Field invalid={Boolean(errors.selectedWorkMode)}>
                      <Field.Label required>
                        {t("employee.schedule.newWorkMode")}
                      </Field.Label>
                      <Tabs
                        variant="switcher"
                        value={field.value ?? undefined}
                        onValueChange={(val) => {
                          field.onChange(val as WorkMode)
                          clearErrors("selectedWorkMode")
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
                      {errors.selectedWorkMode && (
                        <Field.Error>
                          {errors.selectedWorkMode.message}
                        </Field.Error>
                      )}
                    </Field>
                  )}
                />
              </>
            )}
          </Modal.Body>

          <Modal.Footer className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleClose(false)}
              className="w-full sm:w-auto"
            >
              {t("common.actions.cancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={bulkMutation.isPending}
              disabled={bulkMutation.isPending}
              className="w-full sm:w-auto"
            >
              {t("common.actions.apply")}
            </Button>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal>
  )
}
