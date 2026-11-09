"use client"

import type { WorkMode } from "@krew/contracts-shift"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Input } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { Select, SelectOption } from "@krew/ui/components/select"
import * as React from "react"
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

  const [updateType, setUpdateType] = React.useState<"TIMING" | "WORK_MODE">(
    "TIMING"
  )
  const [startTime, setStartTime] = React.useState("")
  const [endTime, setEndTime] = React.useState("")
  const [graceMinutes, setGraceMinutes] = React.useState("")
  const [selectedDay, setSelectedDay] = React.useState<number | "">("")
  const [selectedWorkMode, setSelectedWorkMode] = React.useState<WorkMode | "">(
    ""
  )
  const [error, setError] = React.useState<string | null>(null)

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setStartTime("")
      setEndTime("")
      setGraceMinutes("")
      setSelectedDay("")
      setSelectedWorkMode("")
      setError(null)
    }
    onOpenChange(nextOpen)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    try {
      if (updateType === "TIMING") {
        if (!startTime || !endTime) {
          setError(
            `${t("employee.schedule.startTime")} / ${t("employee.schedule.endTime")} required`
          )
          return
        }
        await bulkMutation.mutateAsync({
          userIds: selectedUserIds,
          timing: {
            startTime: `${startTime.slice(0, 5)}:00`,
            endTime: `${endTime.slice(0, 5)}:00`,
            graceMinutes: graceMinutes ? parseInt(graceMinutes, 10) : undefined,
          },
        })
      } else {
        if (selectedDay === "" || !selectedWorkMode) {
          setError(
            `${t("employee.schedule.targetWeekday")} / ${t("employee.schedule.newWorkMode")} required`
          )
          return
        }
        await bulkMutation.mutateAsync({
          userIds: selectedUserIds,
          workModeUpdate: {
            dayOfWeek: selectedDay,
            workMode: selectedWorkMode,
          },
        })
      }
      handleClose(false)
      onSuccess?.()
    } catch (err) {
      setError(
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

        <form onSubmit={handleSubmit}>
          <Modal.Body className="space-y-4">
            {error && (
              <div className="rounded-card border border-status-rejected-bg bg-status-rejected-bg/20 p-3 text-caption-12 text-status-rejected">
                {error}
              </div>
            )}

            <Field>
              <Field.Label>{t("employee.schedule.updateType")}</Field.Label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant={updateType === "TIMING" ? "primary" : "secondary"}
                  size="sm"
                  role="tab"
                  aria-selected={updateType === "TIMING"}
                  onClick={() => setUpdateType("TIMING")}
                  className="flex-1"
                >
                  {t("employee.schedule.shiftTimings")}
                </Button>
                <Button
                  type="button"
                  variant={updateType === "WORK_MODE" ? "primary" : "secondary"}
                  size="sm"
                  role="tab"
                  aria-selected={updateType === "WORK_MODE"}
                  onClick={() => setUpdateType("WORK_MODE")}
                  className="flex-1"
                >
                  {t("employee.schedule.workMode")}
                </Button>
              </div>
            </Field>

            {updateType === "TIMING" ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field>
                    <Field.Label>
                      {t("employee.schedule.startTime")}
                    </Field.Label>
                    <Input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      required
                    />
                  </Field>
                  <Field>
                    <Field.Label>{t("employee.schedule.endTime")}</Field.Label>
                    <Input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      required
                    />
                  </Field>
                </div>
                <Field>
                  <Field.Label>
                    {t("employee.schedule.graceMinutes")}
                  </Field.Label>
                  <Input
                    type="number"
                    min={0}
                    max={120}
                    value={graceMinutes}
                    onChange={(e) => setGraceMinutes(e.target.value)}
                    placeholder="15"
                  />
                </Field>
              </>
            ) : (
              <>
                <Field>
                  <Field.Label>
                    {t("employee.schedule.targetWeekday")}
                  </Field.Label>
                  <Select
                    value={selectedDay !== "" ? String(selectedDay) : undefined}
                    onValueChange={(val) => {
                      setSelectedDay(parseInt(val, 10))
                      setError(null)
                    }}
                    placeholder={t("employee.schedule.selectWeekday")}
                  >
                    {DAY_OPTIONS.map((opt) => (
                      <SelectOption key={opt.value} value={String(opt.value)}>
                        {t(
                          `employee.schedule.weekdays.${opt.key}` as "employee.schedule.weekdays.0"
                        )}
                      </SelectOption>
                    ))}
                  </Select>
                </Field>

                <Field>
                  <Field.Label>
                    {t("employee.schedule.newWorkMode")}
                  </Field.Label>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant={
                        selectedWorkMode === "IN_OFFICE"
                          ? "primary"
                          : "secondary"
                      }
                      size="sm"
                      role="tab"
                      aria-selected={selectedWorkMode === "IN_OFFICE"}
                      onClick={() => setSelectedWorkMode("IN_OFFICE")}
                      className="flex-1"
                    >
                      {t("employee.schedule.inOffice")}
                    </Button>
                    <Button
                      type="button"
                      variant={
                        selectedWorkMode === "REMOTE_WFH"
                          ? "primary"
                          : "secondary"
                      }
                      size="sm"
                      role="tab"
                      aria-selected={selectedWorkMode === "REMOTE_WFH"}
                      onClick={() => setSelectedWorkMode("REMOTE_WFH")}
                      className="flex-1"
                    >
                      {t("employee.schedule.remoteWfh")}
                    </Button>
                  </div>
                </Field>
              </>
            )}
          </Modal.Body>

          <Modal.Footer className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleClose(false)}
            >
              {t("common.actions.cancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={bulkMutation.isPending}
              disabled={bulkMutation.isPending}
            >
              {t("common.actions.apply")}
            </Button>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal>
  )
}
