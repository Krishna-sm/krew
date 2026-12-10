"use client"

import {
  HOLIDAY_CATEGORIES,
  holidayFormMessages,
  holidayFormSchema,
  type HolidayCategory,
  type HolidayFormValues,
  type HolidayResponse,
} from "@krew/contracts-holiday"
import { isAbortError, toApiError } from "@krew/infra/api-error"
import { createZodResolver } from "@krew/infra/forms"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { DatePicker } from "@krew/ui/components/date-picker"
import { Field } from "@krew/ui/components/field"
import { Input } from "@krew/ui/components/input"
import { Modal } from "@krew/ui/components/modal"
import { Notice } from "@krew/ui/components/notice"
import { Select, SelectOption } from "@krew/ui/components/select"
import { Switch } from "@krew/ui/components/switch"
import { Textarea } from "@krew/ui/components/textarea"
import { toast } from "@krew/ui/components/toast"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"
import { Controller, useForm } from "react-hook-form"

import { useCreateHolidayMutation, useUpdateHolidayMutation } from "../api"

export interface HolidayFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  calendarId: string
  year: number
  holiday?: HolidayResponse | null
}

function HolidayFormBody({
  calendarId,
  year,
  holiday,
  onClose,
}: {
  calendarId: string
  year: number
  holiday?: HolidayResponse | null
  onClose: () => void
}) {
  const { t } = useT()
  const isEdit = Boolean(holiday)
  const createMutation = useCreateHolidayMutation()
  const updateMutation = useUpdateHolidayMutation()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: createZodResolver(holidayFormSchema, holidayFormMessages),
    defaultValues: {
      name: holiday?.name ?? "",
      date: holiday?.date ?? `${year}-01-26`,
      category: holiday?.category ?? "Festival",
      reason: holiday?.reason ?? "",
      isOptional: holiday?.isOptional ?? false,
      notifyEmployees: holiday?.notifyEmployees ?? true,
    },
  })

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const onSubmit = async (values: HolidayFormValues) => {
    setServerError(null)
    try {
      if (isEdit && holiday) {
        await updateMutation.mutateAsync({
          id: holiday.id,
          input: {
            name: values.name,
            date: values.date,
            category: values.category,
            reason: values.reason,
            isOptional: values.isOptional,
            notifyEmployees: values.notifyEmployees,
          },
        })
        toast.success(t("holiday.modal.updated"))
      } else {
        await createMutation.mutateAsync({
          calendarId,
          name: values.name,
          date: values.date,
          category: values.category,
          reason: values.reason,
          isOptional: values.isOptional,
          notifyEmployees: values.notifyEmployees,
        })
        toast.success(t("holiday.modal.created"))
      }
      onClose()
    } catch (error) {
      if (isAbortError(error)) return
      setServerError(toApiError(error).message)
    }
  }

  return (
    <>
      <Modal.Header>
        <Modal.Title>
          {isEdit
            ? t("holiday.modal.editTitle")
            : t("holiday.modal.createTitle")}
        </Modal.Title>
        <Modal.Description>{t("holiday.modal.description")}</Modal.Description>
        <Modal.CloseButton />
      </Modal.Header>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Modal.Body className="space-y-4">
          {serverError && <Notice variant="danger" description={serverError} />}

          <Field invalid={Boolean(errors.name)}>
            <Field.Label required>{t("holiday.modal.nameLabel")}</Field.Label>
            <Input
              placeholder={t("holiday.modal.namePlaceholder")}
              {...register("name")}
            />
            <Field.Error>{errors.name?.message}</Field.Error>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field invalid={Boolean(errors.date)}>
              <Field.Label required>{t("holiday.modal.dateLabel")}</Field.Label>
              <Controller
                control={control}
                name="date"
                render={({ field }) => (
                  <DatePicker
                    value={field.value}
                    min={`${year}-01-01`}
                    max={`${year}-12-31`}
                    onValueChange={field.onChange}
                    aria-label={t("holiday.modal.dateLabel")}
                  />
                )}
              />
              <Field.Error>{errors.date?.message}</Field.Error>
            </Field>

            <Field invalid={Boolean(errors.category)}>
              <Field.Label required>
                {t("holiday.modal.categoryLabel")}
              </Field.Label>
              <Controller
                control={control}
                name="category"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      if (val) {
                        field.onChange(val as HolidayCategory)
                      }
                    }}
                    placeholder={t("holiday.modal.categoryPlaceholder")}
                    aria-label={t("holiday.modal.categoryLabel")}
                    renderValue={(val) => val}
                  >
                    {HOLIDAY_CATEGORIES.map((category) => (
                      <SelectOption
                        key={category}
                        value={category}
                        label={category}
                      >
                        {category}
                      </SelectOption>
                    ))}
                  </Select>
                )}
              />
              <Field.Error>{errors.category?.message}</Field.Error>
            </Field>
          </div>

          <Field invalid={Boolean(errors.reason)}>
            <Field.Label required>{t("holiday.modal.reasonLabel")}</Field.Label>
            <Textarea
              rows={3}
              placeholder={t("holiday.modal.reasonPlaceholder")}
              {...register("reason")}
            />
            <Field.Error>{errors.reason?.message}</Field.Error>
          </Field>

          <div className="space-y-3 rounded-card border border-border p-3">
            <div className="flex items-center justify-between gap-3">
              <Typography variant="caption-12">
                {t("holiday.modal.isOptionalLabel")}
              </Typography>
              <Controller
                control={control}
                name="isOptional"
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    aria-label={t("holiday.modal.isOptionalLabel")}
                  />
                )}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <Typography variant="caption-12">
                {t("holiday.modal.notifyLabel")}
              </Typography>
              <Controller
                control={control}
                name="notifyEmployees"
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    aria-label={t("holiday.modal.notifyLabel")}
                  />
                )}
              />
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button type="button" variant="secondary" onClick={onClose}>
            {t("common.actions.cancel")}
          </Button>
          <Button type="submit" variant="primary" loading={isSubmitting}>
            {isEdit ? t("common.actions.save") : t("common.actions.create")}
          </Button>
        </Modal.Footer>
      </form>
    </>
  )
}

export function HolidayFormDialog({
  open,
  onOpenChange,
  calendarId,
  year,
  holiday,
}: HolidayFormDialogProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <Modal.Content>
        {open && (
          <HolidayFormBody
            key={holiday?.id ?? `new-${calendarId}`}
            calendarId={calendarId}
            year={year}
            holiday={holiday}
            onClose={() => onOpenChange(false)}
          />
        )}
      </Modal.Content>
    </Modal>
  )
}
