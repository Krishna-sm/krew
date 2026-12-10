"use client"

import type { HolidayResponse } from "@krew/contracts-holiday"
import { isAbortError, toApiError } from "@krew/infra/api-error"
import { formatDisplayDate, localToday } from "@krew/infra/date"
import { LocalsProvider, useT } from "@krew/locals/client"
import { Alert } from "@krew/ui/components/alert"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Card } from "@krew/ui/components/card"
import { EmptyState } from "@krew/ui/components/empty-state"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { Input, InputGroup } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { Select, SelectOption } from "@krew/ui/components/select"
import { Skeleton } from "@krew/ui/components/skeleton"
import { Table } from "@krew/ui/components/table"
import { toast } from "@krew/ui/components/toast"
import { Tooltip } from "@krew/ui/components/tooltip"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"

import { HasPermission } from "@/lib/access-control"

import {
  useCloneHolidaysMutation,
  useCreateHolidayCalendarMutation,
  useDeleteHolidayMutation,
  useHolidayCalendarsQuery,
  useHolidaysByCalendarQuery,
  useWorkCalendarPolicyQuery,
} from "../api"
import { HolidayFormDialog } from "./holiday-form-dialog"
import { WorkWeekPolicyCard } from "./work-week-policy-card"

const DAY_SHORT_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const YEAR_OPTIONS = [2025, 2026, 2027, 2028] as const

function CalendarPageInner() {
  const { t } = useT()
  const currentYear = React.useMemo(() => Number(localToday().slice(0, 4)), [])

  const [selectedYear, setSelectedYear] = React.useState<number>(currentYear)
  const [selectedCalendarId, setSelectedCalendarId] = React.useState<string>("")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [formOpen, setFormOpen] = React.useState(false)
  const [editingHoliday, setEditingHoliday] =
    React.useState<HolidayResponse | null>(null)
  const [deletingHoliday, setDeletingHoliday] =
    React.useState<HolidayResponse | null>(null)
  const [cloneAlertOpen, setCloneAlertOpen] = React.useState(false)
  const [newCalendarModalOpen, setNewCalendarModalOpen] = React.useState(false)
  const [newCalendarName, setNewCalendarName] = React.useState("")

  const policyQuery = useWorkCalendarPolicyQuery()
  const calendarsQuery = useHolidayCalendarsQuery({ year: selectedYear })

  const calendars = calendarsQuery.data ?? []

  const activeCalendar = React.useMemo(() => {
    if (calendars.length === 0) return null
    return (
      calendars.find((c) => c.id === selectedCalendarId) ??
      calendars.find((c) => c.isDefault) ??
      calendars[0] ??
      null
    )
  }, [calendars, selectedCalendarId])

  React.useEffect(() => {
    const trimmed = searchQuery.trim()
    if (!trimmed) {
      setDebouncedSearch("")
      return
    }
    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const holidaysQuery = useHolidaysByCalendarQuery(activeCalendar?.id, {
    search: debouncedSearch || undefined,
  })
  const deleteMutation = useDeleteHolidayMutation()
  const cloneMutation = useCloneHolidaysMutation()
  const createCalendarMutation = useCreateHolidayCalendarMutation()

  const handleOpenCreate = () => {
    setEditingHoliday(null)
    setFormOpen(true)
  }

  const handleOpenEdit = (row: HolidayResponse) => {
    setEditingHoliday(row)
    setFormOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deletingHoliday) return
    try {
      await deleteMutation.mutateAsync(deletingHoliday.id)
      toast.success(t("holiday.modal.deleted"))
      setDeletingHoliday(null)
    } catch (error) {
      if (isAbortError(error)) return
      toast.error(toApiError(error).message)
    }
  }

  const handleCloneConfirm = async () => {
    if (!activeCalendar) return
    try {
      const res = await cloneMutation.mutateAsync({
        targetCalendarId: activeCalendar.id,
        sourceYear: selectedYear - 1,
      })
      toast.success(
        t("holiday.calendar.cloned", {
          created: res.createdCount,
          skipped: res.skippedCount,
        })
      )
      setCloneAlertOpen(false)
    } catch (error) {
      if (isAbortError(error)) return
      toast.error(toApiError(error).message)
    }
  }

  const handleCreateCalendar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newCalendarName.trim().length < 2) return
    try {
      const created = await createCalendarMutation.mutateAsync({
        name: newCalendarName.trim(),
        year: selectedYear,
        isDefault: calendars.length === 0,
      })
      setSelectedCalendarId(created.id)
      setNewCalendarName("")
      setNewCalendarModalOpen(false)
      toast.success(t("holiday.calendar.calendarCreated"))
    } catch (error) {
      if (isAbortError(error)) return
      toast.error(toApiError(error).message)
    }
  }

  return (
    <HasPermission
      resource="holidays"
      action="view"
      fallback={
        <div className="p-6">
          <EmptyState
            media="not-found"
            title={t("holiday.forbidden.title")}
            description={t("holiday.forbidden.description")}
          />
        </div>
      }
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <Typography variant="display-28">{t("holiday.title")}</Typography>
            <Typography variant="body-14" color="text-muted">
              {t("holiday.subtitle")}
            </Typography>
          </div>

          <HasPermission resource="holidays" action="create" fallback={null}>
            <div className="flex flex-wrap items-center gap-2">
              {activeCalendar && (
                <Tooltip
                  content={t("holiday.calendar.cloneFromPrevious", {
                    year: selectedYear - 1,
                  })}
                >
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setCloneAlertOpen(true)}
                  >
                    {t("common.actions.clone")}
                  </Button>
                </Tooltip>
              )}

              {activeCalendar && (
                <Button variant="primary" size="md" onClick={handleOpenCreate}>
                  <Icon name="Plus" size="sm" />
                  {t("common.actions.create")}
                </Button>
              )}
            </div>
          </HasPermission>
        </div>

        {policyQuery.isLoading ? (
          <Skeleton className="h-52 w-full rounded-card" />
        ) : policyQuery.data ? (
          <WorkWeekPolicyCard policy={policyQuery.data} />
        ) : null}

        <Card padding="lg" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-32">
                <Field>
                  <Field.Label>{t("holiday.calendar.yearLabel")}</Field.Label>
                  <Select
                    value={String(selectedYear)}
                    onValueChange={(val) => setSelectedYear(Number(val))}
                    aria-label={t("holiday.calendar.yearLabel")}
                  >
                    {YEAR_OPTIONS.map((y) => (
                      <SelectOption key={y} value={String(y)}>
                        {String(y)}
                      </SelectOption>
                    ))}
                  </Select>
                </Field>
              </div>

              {calendars.length > 0 && (
                <div className="min-w-60">
                  <Field>
                    <Field.Label>
                      {t("holiday.calendar.calendarLabel")}
                    </Field.Label>
                    <Select
                      value={activeCalendar?.id ?? ""}
                      onValueChange={(val) => setSelectedCalendarId(val)}
                      renderValue={(val) =>
                        calendars.find((c) => c.id === val)?.name ?? val
                      }
                      aria-label={t("holiday.calendar.calendarLabel")}
                    >
                      {calendars.map((cal) => (
                        <SelectOption
                          key={cal.id}
                          value={cal.id}
                          label={cal.name}
                        >
                          {cal.name}
                        </SelectOption>
                      ))}
                    </Select>
                  </Field>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <div className="w-full sm:w-64">
                <InputGroup className="h-10">
                  <InputGroup.Prefix>
                    <Icon name="Search" size="sm" color="text-muted" />
                  </InputGroup.Prefix>
                  <InputGroup.Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t("common.search.placeholder", {
                      resource: t("holiday.pluralName"),
                    })}
                    aria-label={t("common.search.placeholder", {
                      resource: t("holiday.pluralName"),
                    })}
                    data-testid="holiday-search-input"
                  />
                  {searchQuery && (
                    <InputGroup.Suffix>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSearchQuery("")
                          setDebouncedSearch("")
                        }}
                        className="h-6 w-6 p-0 text-text-muted hover:text-text"
                        aria-label={t("common.search.clear")}
                      >
                        <Icon name="X" size="sm" color="text-muted" />
                      </Button>
                    </InputGroup.Suffix>
                  )}
                </InputGroup>
              </div>

              <HasPermission
                resource="holidays"
                action="create"
                fallback={null}
              >
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setNewCalendarModalOpen(true)}
                >
                  <Icon name="CalendarCheck" size="sm" />
                  {t("common.actions.create")}
                </Button>
              </HasPermission>
            </div>
          </div>

          {!activeCalendar && !calendarsQuery.isLoading ? (
            <EmptyState
              media="empty"
              title={t("holiday.calendar.emptyTitle")}
              description={t("holiday.calendar.emptyDescription")}
              action={{
                children: t("common.actions.create"),
                onClick: () => setNewCalendarModalOpen(true),
                variant: "primary",
              }}
            />
          ) : holidaysQuery.isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full rounded-card" />
              <Skeleton className="h-12 w-full rounded-card" />
              <Skeleton className="h-12 w-full rounded-card" />
            </div>
          ) : (
            <Table.Root>
              <Table.Header>
                <Table.Row>
                  <Table.Head>{t("holiday.table.date")}</Table.Head>
                  <Table.Head>{t("holiday.table.name")}</Table.Head>
                  <Table.Head>{t("holiday.table.category")}</Table.Head>
                  <Table.Head>{t("holiday.table.type")}</Table.Head>
                  <Table.Head>{t("holiday.table.reason")}</Table.Head>
                  <Table.Head align="right">
                    {t("holiday.table.actions")}
                  </Table.Head>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {(holidaysQuery.data ?? []).length === 0 ? (
                  <Table.Empty colSpan={6}>
                    <Typography variant="body-14" color="text-muted">
                      {debouncedSearch
                        ? t("common.search.resultsFor", {
                            query: debouncedSearch,
                          })
                        : t("holiday.calendar.emptyDescription")}
                    </Typography>
                  </Table.Empty>
                ) : (
                  (holidaysQuery.data ?? []).map((row) => (
                    <Table.Row key={row.id}>
                      <Table.Cell className="whitespace-nowrap">
                        <div className="flex flex-col">
                          <Typography variant="body-14-medium">
                            {formatDisplayDate(row.date)}
                          </Typography>
                          <Typography variant="caption-12" color="text-muted">
                            {DAY_SHORT_LABELS[row.dayOfWeek]}
                          </Typography>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="flex flex-wrap items-center gap-2">
                          <Typography variant="body-14-medium">
                            {row.name}
                          </Typography>
                          {row.isWeekendClash && (
                            <Badge variant="warning">
                              <Badge.Label>
                                {t("holiday.table.weekendClash")}
                              </Badge.Label>
                            </Badge>
                          )}
                          {row.isSubstituted && row.substitutedDate && (
                            <Badge variant="info">
                              <Badge.Label>
                                {t("holiday.table.substituted", {
                                  date: formatDisplayDate(row.substitutedDate),
                                })}
                              </Badge.Label>
                            </Badge>
                          )}
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <Badge variant="neutral">
                          <Badge.Label>{row.category}</Badge.Label>
                        </Badge>
                      </Table.Cell>
                      <Table.Cell>
                        <Badge variant={row.isOptional ? "info" : "success"}>
                          <Badge.Label>
                            {row.isOptional
                              ? t("holiday.table.restricted")
                              : t("holiday.table.mandatory")}
                          </Badge.Label>
                        </Badge>
                      </Table.Cell>
                      <Table.Cell className="max-w-xs">
                        <Typography
                          variant="caption-12"
                          color="text-muted"
                          className="line-clamp-2"
                        >
                          {row.reason}
                        </Typography>
                      </Table.Cell>
                      <Table.Cell align="right" className="whitespace-nowrap">
                        <div className="flex justify-end gap-2">
                          <HasPermission
                            resource="holidays"
                            action="edit"
                            fallback={null}
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenEdit(row)}
                            >
                              {t("common.actions.edit")}
                            </Button>
                          </HasPermission>
                          <HasPermission
                            resource="holidays"
                            action="delete"
                            fallback={null}
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeletingHoliday(row)}
                            >
                              {t("common.actions.delete")}
                            </Button>
                          </HasPermission>
                        </div>
                      </Table.Cell>
                    </Table.Row>
                  ))
                )}
              </Table.Body>
            </Table.Root>
          )}
        </Card>

        {activeCalendar && (
          <HolidayFormDialog
            open={formOpen}
            onOpenChange={setFormOpen}
            calendarId={activeCalendar.id}
            year={activeCalendar.year}
            holiday={editingHoliday}
          />
        )}

        <Modal
          open={newCalendarModalOpen}
          onOpenChange={setNewCalendarModalOpen}
        >
          <Modal.Content>
            <Modal.Header>
              <Modal.Title>
                {t("holiday.calendar.createCalendarTitle")}
              </Modal.Title>
              <Modal.CloseButton />
            </Modal.Header>
            <form onSubmit={handleCreateCalendar}>
              <Modal.Body>
                <Field>
                  <Field.Label required>
                    {t("holiday.calendar.calendarName")}
                  </Field.Label>
                  <Input
                    value={newCalendarName}
                    onChange={(e) => setNewCalendarName(e.target.value)}
                    placeholder={`India National Calendar ${selectedYear}`}
                  />
                </Field>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setNewCalendarModalOpen(false)}
                >
                  {t("common.actions.cancel")}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={createCalendarMutation.isPending}
                >
                  {t("common.actions.create")}
                </Button>
              </Modal.Footer>
            </form>
          </Modal.Content>
        </Modal>

        <Alert
          open={Boolean(deletingHoliday)}
          onOpenChange={(open) => !open && setDeletingHoliday(null)}
          title={t("holiday.modal.deleteTitle")}
          description={
            deletingHoliday
              ? t("holiday.modal.deleteDescription", {
                  name: deletingHoliday.name,
                  date: formatDisplayDate(deletingHoliday.date),
                })
              : undefined
          }
          actions={[
            {
              children: t("common.actions.cancel"),
              variant: "secondary",
              onClick: () => setDeletingHoliday(null),
            },
            {
              children: t("common.actions.delete"),
              variant: "destructive",
              onClick: handleDeleteConfirm,
              buttonProps: { loading: deleteMutation.isPending },
            },
          ]}
        />

        <Alert
          open={cloneAlertOpen}
          onOpenChange={setCloneAlertOpen}
          title={t("holiday.calendar.cloneConfirmTitle", {
            sourceYear: selectedYear - 1,
          })}
          description={t("holiday.calendar.cloneConfirmDescription", {
            sourceYear: selectedYear - 1,
            targetYear: selectedYear,
          })}
          actions={[
            {
              children: t("common.actions.cancel"),
              variant: "secondary",
              onClick: () => setCloneAlertOpen(false),
            },
            {
              children: t("common.actions.apply"),
              variant: "primary",
              onClick: handleCloneConfirm,
              buttonProps: { loading: cloneMutation.isPending },
            },
          ]}
        />
      </div>
    </HasPermission>
  )
}

export function CalendarPageContent() {
  return (
    <LocalsProvider>
      <React.Suspense fallback={null}>
        <CalendarPageInner />
      </React.Suspense>
    </LocalsProvider>
  )
}
