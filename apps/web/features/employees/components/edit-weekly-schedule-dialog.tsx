"use client"

import { WORK_MODE, type WeeklyScheduleDayInput } from "@krew/contracts-shift"
import { getErrorMessage } from "@krew/infra/api-error"
import { toIsoTime, toShortTime } from "@krew/infra/date"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Checkbox } from "@krew/ui/components/checkbox"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Modal } from "@krew/ui/components/modal"
import { Tabs } from "@krew/ui/components/tabs"
import { TimePicker } from "@krew/ui/components/time-picker"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

import { useUpdateWeeklyScheduleMutation } from "../api"

export interface EditWeeklyScheduleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employeeId: string
  initialSchedule: WeeklyScheduleDayInput[]
}

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]

function EditWeeklyScheduleDialogForm({
  employeeId,
  initialSchedule,
  onClose,
}: {
  employeeId: string
  initialSchedule: WeeklyScheduleDayInput[]
  onClose: () => void
}) {
  const { t } = useT()
  const updateMutation = useUpdateWeeklyScheduleMutation()

  const [days, setDays] =
    React.useState<WeeklyScheduleDayInput[]>(initialSchedule)
  const [error, setError] = React.useState<string | null>(null)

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
        setError(
          `${DAY_NAMES[d.dayOfWeek]}: ${t("employee.schedule.startTime")} / ${t("employee.schedule.endTime")}`
        )
        return
      }
    }

    try {
      await updateMutation.mutateAsync({
        id: employeeId,
        input: { days },
      })
      onClose()
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to update weekly schedule"))
    }
  }

  return (
    <>
      <Modal.Header>
        <Modal.Title>{t("employee.schedule.editWeeklyTitle")}</Modal.Title>
        <Modal.Description>
          {t("employee.schedule.editWeeklyDescription")}
        </Modal.Description>
        <Modal.CloseButton />
      </Modal.Header>

      <form onSubmit={handleSubmit} noValidate>
        <Modal.Body className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
          {error && (
            <div className="rounded-card border border-status-rejected-bg bg-status-rejected-bg/20 p-3 text-caption-12 text-status-rejected">
              {error}
            </div>
          )}

          <div className="divide-y divide-border">
            {days.map((day) => {
              const dayName = DAY_NAMES[day.dayOfWeek]
              return (
                <div key={day.dayOfWeek} className="space-y-2 py-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={day.isWorkingDay}
                        onCheckedChange={(checked) =>
                          handleDayChange(day.dayOfWeek, {
                            isWorkingDay: Boolean(checked),
                            startTime: checked
                              ? (day.startTime ?? "09:30:00")
                              : null,
                            endTime: checked
                              ? (day.endTime ?? "18:30:00")
                              : null,
                          })
                        }
                        aria-label={`Toggle ${dayName}`}
                      />
                      <Typography
                        as="span"
                        variant="body-14-medium"
                        color={day.isWorkingDay ? "text" : "text-muted"}
                      >
                        {dayName}
                      </Typography>
                    </div>

                    {day.isWorkingDay ? (
                      <div className="flex items-center gap-2">
                        <Tabs
                          variant="switcher"
                          value={day.workMode}
                          onValueChange={(val) =>
                            handleDayChange(day.dayOfWeek, {
                              workMode: val as "IN_OFFICE" | "REMOTE_WFH",
                            })
                          }
                          className="w-full sm:w-auto"
                        >
                          <Tabs.List
                            aria-label={t("employee.schedule.workMode")}
                            className="w-full sm:w-auto"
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
                      >
                        {t("employee.schedule.weekOff")}
                      </Typography>
                    )}
                  </div>

                  {day.isWorkingDay && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:pl-8">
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
                        aria-label={t(
                          "employee.schedule.alternateSaturdaysOff"
                        )}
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
        </Modal.Body>

        <Modal.Footer className="flex flex-col-reverse items-center justify-end gap-2 sm:flex-row">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            {t("common.actions.cancel")}
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={updateMutation.isPending}
            disabled={updateMutation.isPending}
            className="w-full sm:w-auto"
          >
            {t("common.actions.save")}
          </Button>
        </Modal.Footer>
      </form>
    </>
  )
}

export function EditWeeklyScheduleDialog({
  open,
  onOpenChange,
  employeeId,
  initialSchedule,
}: EditWeeklyScheduleDialogProps) {
  if (!open) return null

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <Modal.Backdrop />
      <Modal.Content className="max-w-2xl">
        <EditWeeklyScheduleDialogForm
          key={employeeId}
          employeeId={employeeId}
          initialSchedule={initialSchedule}
          onClose={() => onOpenChange(false)}
        />
      </Modal.Content>
    </Modal>
  )
}
