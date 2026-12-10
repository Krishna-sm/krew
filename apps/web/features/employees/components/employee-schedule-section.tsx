"use client"

import {
  DAY_TYPE,
  WORK_MODE,
  type ResolvedDaySchedule,
  type WeeklyScheduleDayInput,
} from "@krew/contracts-shift"
import {
  extractYearMonth,
  formatDisplayTime,
  localToday,
  MONTH_NAMES,
  toYearMonth,
  type YearMonthString,
} from "@krew/infra/date"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Skeleton } from "@krew/ui/components/skeleton"
import { Tooltip } from "@krew/ui/components/tooltip"
import { Typography } from "@krew/ui/components/typography"
import { useRouter } from "next/navigation"
import * as React from "react"

import { HasPermission } from "@/lib/access-control"

import { useEmployeeCalendarQuery, useWeeklyScheduleQuery } from "../api"
import { DayOverrideDialog } from "./day-override-dialog"

export interface EmployeeScheduleSectionProps {
  employeeId: string
}

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export function EmployeeScheduleSection({
  employeeId,
}: EmployeeScheduleSectionProps) {
  const { t } = useT()
  const router = useRouter()

  const [selectedMonth, setSelectedMonth] = React.useState<YearMonthString>(
    () => extractYearMonth(localToday())
  )

  const [selectedDayForOverride, setSelectedDayForOverride] =
    React.useState<ResolvedDaySchedule | null>(null)

  const scheduleQuery = useWeeklyScheduleQuery(employeeId)
  const calendarQuery = useEmployeeCalendarQuery(employeeId, selectedMonth)

  const handlePrevMonth = () => {
    const [y, m] = selectedMonth.split("-").map(Number) as [number, number]
    const prev = new Date(Date.UTC(y, m - 2, 1))
    setSelectedMonth(
      toYearMonth(
        `${prev.getUTCFullYear()}-${String(prev.getUTCMonth() + 1).padStart(2, "0")}`
      )
    )
  }

  const handleNextMonth = () => {
    const [y, m] = selectedMonth.split("-").map(Number) as [number, number]
    const next = new Date(Date.UTC(y, m, 1))
    setSelectedMonth(
      toYearMonth(
        `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}`
      )
    )
  }

  const monthTitle = React.useMemo(() => {
    const [yearStr, monthStr] = selectedMonth.split("-")
    const monthIndex = Number(monthStr) - 1
    const monthName = MONTH_NAMES[monthIndex] ?? ""
    return `${monthName} ${yearStr}`
  }, [selectedMonth])

  // Leading empty days in calendar grid for proper day-of-week alignment
  const firstDayOfWeek = React.useMemo(() => {
    if (!calendarQuery.data || calendarQuery.data.length === 0) return 0
    return calendarQuery.data[0]?.dayOfWeek ?? 0
  }, [calendarQuery.data])

  return (
    <div className="space-y-6">
      {/* 1. Weekly Schedule Card */}
      <div className="space-y-4 rounded-card border border-border bg-surface p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <Typography as="h3" variant="heading-20" color="text">
              {t("employee.schedule.weeklyTitle")}
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-0.5"
            >
              {t("employee.schedule.weeklySubtitle")}
            </Typography>
          </div>

          <HasPermission resource="employees" action="edit" fallback={null}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                router.push(`/employees/${employeeId}/edit?activeTab=shift`)
              }
              disabled={scheduleQuery.isLoading}
            >
              <Icon name="PencilSimple" size="sm" />
              {t("common.actions.edit")}
            </Button>
          </HasPermission>
        </div>

        {scheduleQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-7">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-card" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-7">
            {scheduleQuery.data?.map((day: WeeklyScheduleDayInput) => (
              <div
                key={day.dayOfWeek}
                className={`flex flex-col rounded-card border p-3 ${
                  day.isWorkingDay
                    ? "border-border bg-bg/50"
                    : "border-border/50 bg-surface/30 opacity-75"
                }`}
              >
                <Typography
                  as="span"
                  variant="caption-12-medium"
                  color="text-muted"
                >
                  {DAY_LABELS[day.dayOfWeek]}
                </Typography>

                <div className="mt-2">
                  {day.isWorkingDay ? (
                    <Badge
                      variant={
                        day.workMode === WORK_MODE.IN_OFFICE
                          ? "neutral"
                          : "success"
                      }
                    >
                      <Badge.Label>
                        {day.workMode === WORK_MODE.IN_OFFICE
                          ? t("employee.schedule.inOffice")
                          : t("employee.schedule.remoteWfh")}
                      </Badge.Label>
                    </Badge>
                  ) : (
                    <Badge variant="neutral">
                      <Badge.Label>
                        {t("employee.schedule.weekOff")}
                      </Badge.Label>
                    </Badge>
                  )}
                </div>

                {day.isWorkingDay && day.startTime && day.endTime && (
                  <Typography
                    as="span"
                    variant="caption-12"
                    color="text-muted"
                    className="mt-2 text-[11px]"
                  >
                    {t("employee.schedule.timeRange", {
                      start: formatDisplayTime(day.startTime),
                      end: formatDisplayTime(day.endTime),
                    })}
                  </Typography>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Interactive Monthly Calendar Grid */}
      <div className="space-y-4 rounded-card border border-border bg-surface p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Typography as="h3" variant="heading-20" color="text">
              {t("employee.schedule.calendarTitle")}
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-0.5"
            >
              {t("employee.schedule.calendarSubtitle")}
            </Typography>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handlePrevMonth}
              role="button"
              aria-label={t("employee.schedule.prevMonth")}
            >
              <Icon name="CaretLeft" size="sm" />
            </Button>
            <Typography
              as="span"
              variant="body-14-medium"
              color="text"
              className="w-36 text-center"
            >
              {monthTitle}
            </Typography>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleNextMonth}
              role="button"
              aria-label={t("employee.schedule.nextMonth")}
            >
              <Icon name="CaretRight" size="sm" />
            </Button>
          </div>
        </div>

        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="min-w-130 space-y-2 sm:min-w-0">
            {/* Day Header Row */}
            <div className="grid grid-cols-7 gap-2 border-b border-border pb-2 text-center">
              {DAY_LABELS.map((label) => (
                <Typography
                  key={label}
                  as="span"
                  variant="caption-12-medium"
                  color="text-muted"
                >
                  {label}
                </Typography>
              ))}
            </div>

            {/* Calendar Day Cells */}
            {calendarQuery.isLoading ? (
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 30 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-card" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-7 gap-2">
                {/* Blank leading slots */}
                {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                  <div
                    key={`empty-${i}`}
                    className="h-16 rounded-card bg-transparent"
                  />
                ))}

                {/* Resolved Day Slots */}
                {calendarQuery.data?.map((day: ResolvedDaySchedule) => {
                  const dayNumber = parseInt(day.date.slice(8, 10), 10)

                  return (
                    <div
                      key={day.date}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedDayForOverride(day)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          setSelectedDayForOverride(day)
                        }
                      }}
                      className={`flex h-16 cursor-pointer flex-col items-start justify-between rounded-card border p-2 text-left transition-colors ${
                        day.isOverridden
                          ? "border-primary bg-primary/5 hover:bg-primary/10"
                          : day.dayType === "HOLIDAY"
                            ? "border-warning-border bg-warning/5 hover:bg-warning/10"
                            : day.isWorkingDay
                              ? "hover:border-primary/50 border-border bg-surface"
                              : "border-border/40 bg-surface/30 opacity-80 hover:border-border"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <Typography
                          as="span"
                          variant="caption-12-medium"
                          color={day.isWorkingDay ? "text" : "text-muted"}
                        >
                          {dayNumber}
                        </Typography>

                        {day.isOverridden && (
                          <span
                            className="bg-primary h-2 w-2 rounded-full"
                            title={t("employee.schedule.customOverride")}
                          />
                        )}
                      </div>

                      <div>
                        {day.dayType === DAY_TYPE.HOLIDAY ? (
                          <Tooltip
                            content={
                              day.holidayReason ??
                              day.overrideReason ??
                              t("employee.schedule.holiday")
                            }
                          >
                            <Badge variant="warning">
                              <Badge.Label>
                                {day.holidayName ??
                                  day.overrideReason ??
                                  t("employee.schedule.holiday")}
                              </Badge.Label>
                            </Badge>
                          </Tooltip>
                        ) : day.isWorkingDay ? (
                          <Badge
                            variant={
                              day.workMode === WORK_MODE.IN_OFFICE
                                ? "neutral"
                                : "success"
                            }
                          >
                            <Badge.Label>
                              {day.workMode === WORK_MODE.IN_OFFICE
                                ? t("employee.schedule.office")
                                : t("employee.schedule.wfh")}
                            </Badge.Label>
                          </Badge>
                        ) : (
                          <Badge variant="neutral">
                            <Badge.Label>
                              {t("employee.schedule.off")}
                            </Badge.Label>
                          </Badge>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <DayOverrideDialog
        open={Boolean(selectedDayForOverride)}
        onOpenChange={(open) => !open && setSelectedDayForOverride(null)}
        employeeId={employeeId}
        day={selectedDayForOverride}
      />
    </div>
  )
}
