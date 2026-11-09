"use client"

import type { ResolvedDaySchedule, WorkMode } from "@krew/contracts-shift"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Input } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { Textarea } from "@krew/ui/components/textarea"
import * as React from "react"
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

  const [overrideType, setOverrideType] = React.useState<
    "WEEK_OFF" | "WORKING_DAY"
  >(day.dayType === "WEEK_OFF" ? "WEEK_OFF" : "WORKING_DAY")
  const [workMode, setWorkMode] = React.useState<WorkMode>(day.workMode)
  const [startTime, setStartTime] = React.useState(
    day.startTime ? day.startTime.slice(0, 5) : ""
  )
  const [endTime, setEndTime] = React.useState(
    day.endTime ? day.endTime.slice(0, 5) : ""
  )
  const [reason, setReason] = React.useState(day.overrideReason ?? "")
  const [error, setError] = React.useState<string | null>(null)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (overrideType === "WORKING_DAY" && (!startTime || !endTime)) {
      setError(
        `${t("employee.schedule.startTime")} / ${t("employee.schedule.endTime")} required`
      )
      return
    }
    if (!reason || reason.trim().length < 3) {
      setError(t("employee.schedule.auditReason"))
      return
    }

    try {
      await setOverrideMutation.mutateAsync({
        id: employeeId,
        input: {
          date: day.date,
          isOff: overrideType === "WEEK_OFF",
          overrideWorkMode:
            overrideType === "WORKING_DAY" ? workMode : undefined,
          overrideStartTime:
            overrideType === "WORKING_DAY" && startTime
              ? `${startTime.slice(0, 5)}:00`
              : undefined,
          overrideEndTime:
            overrideType === "WORKING_DAY" && endTime
              ? `${endTime.slice(0, 5)}:00`
              : undefined,
          reason: reason.trim(),
        },
      })
      onClose()
    } catch (err) {
      setError(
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
      setError(err instanceof Error ? err.message : "Failed to revert override")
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

      <form onSubmit={handleSave}>
        <Modal.Body className="space-y-4">
          {error && (
            <div className="rounded-card border border-status-rejected-bg bg-status-rejected-bg/20 p-3 text-caption-12 text-status-rejected">
              {error}
            </div>
          )}

          <Field>
            <Field.Label>{t("employee.schedule.scheduleType")}</Field.Label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant={
                  overrideType === "WORKING_DAY" ? "primary" : "secondary"
                }
                size="sm"
                role="tab"
                aria-selected={overrideType === "WORKING_DAY"}
                onClick={() => setOverrideType("WORKING_DAY")}
                className="flex-1"
              >
                {t("employee.schedule.workingDay")}
              </Button>
              <Button
                type="button"
                variant={overrideType === "WEEK_OFF" ? "primary" : "secondary"}
                size="sm"
                role="tab"
                aria-selected={overrideType === "WEEK_OFF"}
                onClick={() => setOverrideType("WEEK_OFF")}
                className="flex-1"
              >
                {t("employee.schedule.weekOff")}
              </Button>
            </div>
          </Field>

          {overrideType === "WORKING_DAY" && (
            <>
              <Field>
                <Field.Label>{t("employee.schedule.workMode")}</Field.Label>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant={workMode === "IN_OFFICE" ? "primary" : "secondary"}
                    size="sm"
                    role="tab"
                    aria-selected={workMode === "IN_OFFICE"}
                    onClick={() => setWorkMode("IN_OFFICE")}
                    className="flex-1"
                  >
                    {t("employee.schedule.inOffice")}
                  </Button>
                  <Button
                    type="button"
                    variant={
                      workMode === "REMOTE_WFH" ? "primary" : "secondary"
                    }
                    size="sm"
                    role="tab"
                    aria-selected={workMode === "REMOTE_WFH"}
                    onClick={() => setWorkMode("REMOTE_WFH")}
                    className="flex-1"
                  >
                    <Icon name="House" size="sm" />
                    {t("employee.schedule.remoteWfh")}
                  </Button>
                </div>
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field>
                  <Field.Label>{t("employee.schedule.startTime")}</Field.Label>
                  <Input
                    type="time"
                    value={startTime.slice(0, 5)}
                    onChange={(e) => setStartTime(`${e.target.value}:00`)}
                    required
                  />
                </Field>
                <Field>
                  <Field.Label>{t("employee.schedule.endTime")}</Field.Label>
                  <Input
                    type="time"
                    value={endTime.slice(0, 5)}
                    onChange={(e) => setEndTime(`${e.target.value}:00`)}
                    required
                  />
                </Field>
              </div>
            </>
          )}

          <Field>
            <Field.Label>{t("employee.schedule.auditReason")}</Field.Label>
            <Textarea
              rows={3}
              placeholder={t("employee.schedule.auditReasonPlaceholder")}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </Field>
        </Modal.Body>

        <Modal.Footer className="flex items-center justify-between sm:justify-between">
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
            >
              {t("common.actions.restore")}
            </Button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              {t("common.actions.cancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={setOverrideMutation.isPending}
              disabled={setOverrideMutation.isPending}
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
