"use client"

import type { WorkCalendarPolicy } from "@krew/contracts-holiday"
import { isAbortError, toApiError } from "@krew/infra/api-error"
import type { DayOfWeek, WeekdayOccurrence } from "@krew/infra/date"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Card } from "@krew/ui/components/card"
import { DatePicker } from "@krew/ui/components/date-picker"
import { Field } from "@krew/ui/components/field"
import { Input } from "@krew/ui/components/input"
import { Switch } from "@krew/ui/components/switch"
import { toast } from "@krew/ui/components/toast"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

import { HasPermission } from "@/lib/access-control"

import { useUpdateWorkCalendarPolicyMutation } from "../api"

const WEEKDAY_ITEMS: readonly { day: DayOfWeek; label: string }[] = [
  { day: 1, label: "Mon" },
  { day: 2, label: "Tue" },
  { day: 3, label: "Wed" },
  { day: 4, label: "Thu" },
  { day: 5, label: "Fri" },
  { day: 6, label: "Sat" },
  { day: 0, label: "Sun" },
]

const SATURDAY_OCCURRENCES: readonly {
  nth: WeekdayOccurrence
  label: string
}[] = [
  { nth: 1, label: "1st" },
  { nth: 2, label: "2nd" },
  { nth: 3, label: "3rd" },
  { nth: 4, label: "4th" },
  { nth: 5, label: "5th" },
]

export interface WorkWeekPolicyCardProps {
  policy: WorkCalendarPolicy
}

export function WorkWeekPolicyCard({ policy }: WorkWeekPolicyCardProps) {
  const { t } = useT()
  const updatePolicy = useUpdateWorkCalendarPolicyMutation()

  const [weeklyOffDays, setWeeklyOffDays] = React.useState<DayOfWeek[]>(
    policy.weeklyOffDays
  )
  const [alternateSaturdaysOff, setAlternateSaturdaysOff] = React.useState<
    WeekdayOccurrence[]
  >(policy.alternateSaturdaysOff)
  const [restrictedQuota, setRestrictedQuota] = React.useState<string>(
    String(policy.restrictedHolidayQuota)
  )
  const [allowWeekendSubstitution, setAllowWeekendSubstitution] =
    React.useState<boolean>(policy.allowWeekendSubstitution)
  const [payrollLockedUntilDate, setPayrollLockedUntilDate] = React.useState<
    string | null
  >(policy.payrollLockedUntilDate)

  React.useEffect(() => {
    setWeeklyOffDays(policy.weeklyOffDays)
    setAlternateSaturdaysOff(policy.alternateSaturdaysOff)
    setRestrictedQuota(String(policy.restrictedHolidayQuota))
    setAllowWeekendSubstitution(policy.allowWeekendSubstitution)
    setPayrollLockedUntilDate(policy.payrollLockedUntilDate)
  }, [policy])

  const toggleWorkingDay = (day: DayOfWeek) => {
    setWeeklyOffDays((prev) => {
      const isCurrentlyOff = prev.includes(day)
      const next = isCurrentlyOff
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort((a, b) => a - b)
      if (day === 6 && next.includes(6)) {
        setAlternateSaturdaysOff([])
      }
      return next
    })
  }

  const toggleAlternateSaturday = (nth: WeekdayOccurrence) => {
    setWeeklyOffDays((prev) => prev.filter((d) => d !== 6))
    setAlternateSaturdaysOff((prev) =>
      prev.includes(nth)
        ? prev.filter((item) => item !== nth)
        : ([...prev, nth].sort((a, b) => a - b) as WeekdayOccurrence[])
    )
  }

  const handleSave = async () => {
    const parsedQuota = Math.max(0, Math.min(30, Number(restrictedQuota) || 0))
    try {
      await updatePolicy.mutateAsync({
        weeklyOffDays,
        alternateSaturdaysOff,
        restrictedHolidayQuota: parsedQuota,
        allowWeekendSubstitution,
        payrollLockedUntilDate: payrollLockedUntilDate || null,
      })
      toast.success(t("holiday.workWeek.saved"))
    } catch (error) {
      if (isAbortError(error)) return
      toast.error(toApiError(error).message)
    }
  }

  const isSaturdayFullyOff = weeklyOffDays.includes(6)

  return (
    <Card padding="lg" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <Typography variant="subhead-16">
            {t("holiday.workWeek.title")}
          </Typography>
          <Typography variant="caption-12" color="text-muted">
            {t("holiday.workWeek.description")}
          </Typography>
        </div>

        <HasPermission resource="holidays" action="edit" fallback={null}>
          <Button
            variant="primary"
            size="sm"
            loading={updatePolicy.isPending}
            onClick={handleSave}
          >
            {t("common.actions.save")}
          </Button>
        </HasPermission>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Typography variant="caption-12-medium" color="text-muted">
            {t("holiday.workWeek.workingDays")}
          </Typography>
          <div className="flex flex-wrap gap-2">
            {WEEKDAY_ITEMS.map(({ day, label }) => {
              const isWorking = !weeklyOffDays.includes(day)
              return (
                <Button
                  key={day}
                  type="button"
                  size="sm"
                  variant={isWorking ? "primary" : "secondary"}
                  aria-pressed={isWorking}
                  onClick={() => toggleWorkingDay(day)}
                >
                  {label}
                </Button>
              )
            })}
          </div>
        </div>

        <div className="space-y-2">
          <Typography variant="caption-12-medium" color="text-muted">
            {t("holiday.workWeek.alternateSaturdays")}
          </Typography>
          <div className="flex flex-wrap gap-2">
            {SATURDAY_OCCURRENCES.map(({ nth, label }) => {
              const isOff =
                !isSaturdayFullyOff && alternateSaturdaysOff.includes(nth)
              return (
                <Button
                  key={nth}
                  type="button"
                  size="sm"
                  variant={isOff ? "primary" : "secondary"}
                  aria-pressed={isOff}
                  disabled={isSaturdayFullyOff}
                  onClick={() => toggleAlternateSaturday(nth)}
                >
                  {t("holiday.workWeek.saturdaySuffix", { nth: label })}
                </Button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-4 border-t border-border pt-4 md:grid-cols-3">
        <Field>
          <Field.Label>{t("holiday.workWeek.restrictedQuota")}</Field.Label>
          <Input
            type="number"
            min={0}
            max={30}
            value={restrictedQuota}
            onChange={(e) => setRestrictedQuota(e.target.value)}
          />
        </Field>

        <Field>
          <Field.Label>{t("holiday.workWeek.payrollLockedUntil")}</Field.Label>
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <DatePicker
                value={payrollLockedUntilDate}
                onValueChange={(val) => setPayrollLockedUntilDate(val || null)}
                aria-label={t("holiday.workWeek.payrollLockedUntil")}
              />
            </div>
            {payrollLockedUntilDate && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setPayrollLockedUntilDate(null)}
              >
                {t("common.actions.discard")}
              </Button>
            )}
          </div>
          <Field.Description>
            {t("holiday.workWeek.payrollLockedHint")}
          </Field.Description>
        </Field>

        <div className="flex items-center justify-between gap-3 rounded-card border border-border px-4 py-3">
          <Typography variant="caption-12" className="flex-1">
            {t("holiday.workWeek.allowWeekendSubstitution")}
          </Typography>
          <Switch
            checked={allowWeekendSubstitution}
            onCheckedChange={setAllowWeekendSubstitution}
            aria-label={t("holiday.workWeek.allowWeekendSubstitution")}
          />
        </div>
      </div>
    </Card>
  )
}
