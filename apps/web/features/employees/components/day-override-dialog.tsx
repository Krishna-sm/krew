"use client"

import {
  SCHEDULE_TYPE,
  WORK_MODE,
  type ResolvedDaySchedule,
} from "@krew/contracts-shift"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Modal } from "@krew/ui/components/modal"
import { Tabs } from "@krew/ui/components/tabs"
import { Textarea } from "@krew/ui/components/textarea"
import { TimePicker } from "@krew/ui/components/time-picker"
import { Controller } from "react-hook-form"

import { useDayOverride } from "../hooks"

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
  const {
    form: {
      register,
      handleSubmit,
      control,
      clearErrors,
      formState: { errors },
    },
    scheduleType,
    serverError,
    setServerError,
    saveOverride,
    revertOverride,
    isSaving,
    isReverting,
    formattedDate,
  } = useDayOverride({
    employeeId,
    day,
    onSuccess: onClose,
  })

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

      <form onSubmit={handleSubmit(saveOverride)} noValidate>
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
                  <Tabs.List className="flex w-full">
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
                      <Tabs.List className="flex w-full">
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

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

        <Modal.Footer className="flex flex-col-reverse items-center justify-between gap-2 sm:flex-row">
          {day.isOverridden ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={revertOverride}
              disabled={isReverting || isSaving}
              className="w-full sm:w-auto"
            >
              {t("common.actions.restore")}
            </Button>
          ) : (
            <div />
          )}

          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              disabled={isSaving || isReverting}
              className="w-full sm:w-auto"
            >
              {t("common.actions.cancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={isSaving}
              disabled={isSaving || isReverting}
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
