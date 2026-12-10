import {
  DEFAULT_HOLIDAY_CATEGORY_SUGGESTIONS,
  holidayFormMessages,
  holidayFormSchema,
  type HolidayFormValues,
  type HolidayResponse,
} from "@krew/contracts-holiday"
import { toApiError } from "@krew/infra/api-error"
import { localToday } from "@krew/infra/date"
import { createZodResolver } from "@krew/infra/forms"
import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { Chip } from "@krew/ui-native/components/chip"
import { DatePicker } from "@krew/ui-native/components/date-picker"
import { Field } from "@krew/ui-native/components/field"
import { Icon } from "@krew/ui-native/components/icon"
import { Input } from "@krew/ui-native/components/input"
import { Switch } from "@krew/ui-native/components/switch"
import { toast } from "@krew/ui-native/components/toast"
import { Typography } from "@krew/ui-native/components/typography"
import * as React from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { View } from "react-native"

import {
  useCreateHolidayCalendarMutation,
  useCreateHolidayMutation,
  useUpdateHolidayMutation,
} from "../api"

export interface HolidayFormSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  calendarId?: string
  year: number
  holiday?: HolidayResponse | null
}

export function HolidayFormSheet({
  open,
  onOpenChange,
  calendarId,
  year,
  holiday,
}: HolidayFormSheetProps) {
  const { t } = useT()
  const isEdit = Boolean(holiday)
  const createCalendar = useCreateHolidayCalendarMutation()
  const createHoliday = useCreateHolidayMutation()
  const updateHoliday = useUpdateHolidayMutation()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: createZodResolver(holidayFormSchema, holidayFormMessages),
    defaultValues: {
      name: holiday?.name ?? "",
      date: holiday?.date ?? localToday(),
      category: holiday?.category ?? "Festival",
      reason: holiday?.reason ?? "",
      isOptional: holiday?.isOptional ?? false,
      notifyEmployees: holiday?.notifyEmployees ?? true,
    },
  })

  const currentCategory = useWatch({ control, name: "category" })

  React.useEffect(() => {
    if (!open) return
    setServerError(null)
    reset({
      name: holiday?.name ?? "",
      date: holiday?.date ?? localToday(),
      category: holiday?.category ?? "Festival",
      reason: holiday?.reason ?? "",
      isOptional: holiday?.isOptional ?? false,
      notifyEmployees: holiday?.notifyEmployees ?? true,
    })
  }, [open, holiday, reset])

  const isBusy =
    createCalendar.isPending ||
    createHoliday.isPending ||
    updateHoliday.isPending

  const onSubmit = async (values: HolidayFormValues) => {
    setServerError(null)
    try {
      if (isEdit && holiday) {
        await updateHoliday.mutateAsync({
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
        toast.success(t("holiday.modal.updated"), { position: "top" })
      } else {
        let targetCalendarId = calendarId
        if (!targetCalendarId) {
          const createdCal = await createCalendar.mutateAsync({
            name: `India National Calendar ${year}`,
            year,
            isDefault: true,
          })
          targetCalendarId = createdCal.id
        }
        await createHoliday.mutateAsync({
          calendarId: targetCalendarId,
          name: values.name,
          date: values.date,
          category: values.category,
          reason: values.reason,
          isOptional: values.isOptional,
          notifyEmployees: values.notifyEmployees,
        })
        toast.success(t("holiday.modal.created"), { position: "top" })
      }
      onOpenChange(false)
    } catch (error) {
      setServerError(toApiError(error).message)
    }
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={(next) => {
        if (!isBusy) onOpenChange(next)
      }}
      snapPoints={["90%"]}
      dismissible={!isBusy}
    >
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />

      <BottomSheet.Header>
        <BottomSheet.Title>
          {isEdit
            ? t("holiday.modal.editTitle")
            : t("holiday.modal.createTitle")}
        </BottomSheet.Title>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <View className="gap-4 pb-2">
          {serverError ? (
            <View
              className="flex-row items-center gap-2 rounded-button bg-status-rejected-bg px-3.5 py-2.5"
              testID="holiday-form-server-error"
            >
              <Icon name="WarningCircle" size={16} color="status-rejected" />
              <Typography
                variant="caption-12"
                color="status-rejected"
                className="flex-1"
              >
                {serverError}
              </Typography>
            </View>
          ) : null}

          <Field invalid={Boolean(errors.name)}>
            <Field.Label required>{t("holiday.modal.nameLabel")}</Field.Label>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  value={value}
                  onChangeText={(text) => {
                    clearErrors("name")
                    setServerError(null)
                    onChange(text)
                  }}
                  onBlur={onBlur}
                  placeholder={t("holiday.modal.namePlaceholder")}
                  testID="holiday-form-name-input"
                />
              )}
            />
            {errors.name?.message ? (
              <Field.Error>{errors.name.message}</Field.Error>
            ) : null}
          </Field>

          <Field invalid={Boolean(errors.date)}>
            <Field.Label required>{t("holiday.modal.dateLabel")}</Field.Label>
            <Controller
              control={control}
              name="date"
              render={({ field: { onChange, value } }) => (
                <DatePicker
                  value={value}
                  min={`${year}-01-01`}
                  max={`${year}-12-31`}
                  onValueChange={(nextDate) => {
                    clearErrors("date")
                    setServerError(null)
                    onChange(nextDate)
                  }}
                  title={t("holiday.modal.dateLabel")}
                  accessibilityLabel={t("holiday.modal.dateLabel")}
                />
              )}
            />
            {errors.date?.message ? (
              <Field.Error>{errors.date.message}</Field.Error>
            ) : null}
          </Field>

          <Field invalid={Boolean(errors.category)}>
            <Field.Label required>
              {t("holiday.modal.categoryLabel")}
            </Field.Label>
            <Controller
              control={control}
              name="category"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  value={value}
                  onChangeText={(text) => {
                    clearErrors("category")
                    setServerError(null)
                    onChange(text)
                  }}
                  onBlur={onBlur}
                  placeholder={t("holiday.modal.categoryPlaceholder")}
                  testID="holiday-form-category-input"
                />
              )}
            />
            {errors.category?.message ? (
              <Field.Error>{errors.category.message}</Field.Error>
            ) : null}
          </Field>

          <View className="flex-row flex-wrap gap-2">
            {DEFAULT_HOLIDAY_CATEGORY_SUGGESTIONS.map((suggestion) => (
              <Chip
                key={suggestion}
                variant="filter"
                size="sm"
                selected={currentCategory === suggestion}
                label={suggestion}
                onPress={() =>
                  setValue("category", suggestion, { shouldValidate: true })
                }
              />
            ))}
          </View>

          <Field invalid={Boolean(errors.reason)}>
            <Field.Label required>{t("holiday.modal.reasonLabel")}</Field.Label>
            <Controller
              control={control}
              name="reason"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  value={value}
                  onChangeText={(text) => {
                    clearErrors("reason")
                    setServerError(null)
                    onChange(text)
                  }}
                  onBlur={onBlur}
                  placeholder={t("holiday.modal.reasonPlaceholder")}
                  multiline
                  numberOfLines={3}
                  wrapperClassName="h-24"
                  testID="holiday-form-reason-input"
                />
              )}
            />
            {errors.reason?.message ? (
              <Field.Error>{errors.reason.message}</Field.Error>
            ) : null}
          </Field>

          <View className="gap-3 rounded-card border border-border p-3.5">
            <View className="flex-row items-center justify-between gap-3">
              <Typography variant="caption-12" color="text" className="flex-1">
                {t("holiday.modal.isOptionalLabel")}
              </Typography>
              <Controller
                control={control}
                name="isOptional"
                render={({ field: { onChange, value } }) => (
                  <Switch
                    checked={value}
                    onCheckedChange={onChange}
                    accessibilityLabel={t("holiday.modal.isOptionalLabel")}
                  />
                )}
              />
            </View>

            <View className="flex-row items-center justify-between gap-3">
              <Typography variant="caption-12" color="text" className="flex-1">
                {t("holiday.modal.notifyLabel")}
              </Typography>
              <Controller
                control={control}
                name="notifyEmployees"
                render={({ field: { onChange, value } }) => (
                  <Switch
                    checked={value}
                    onCheckedChange={onChange}
                    accessibilityLabel={t("holiday.modal.notifyLabel")}
                  />
                )}
              />
            </View>
          </View>
        </View>
      </BottomSheet.Body>

      <BottomSheet.Footer className="border-t-0 border-transparent">
        <Button
          variant="secondary"
          className="flex-1"
          disabled={isBusy}
          onPress={() => onOpenChange(false)}
          testID="holiday-form-cancel-btn"
        >
          <Button.Label>{t("common.actions.cancel")}</Button.Label>
        </Button>
        <Button
          variant="primary"
          className="flex-1"
          loading={isBusy}
          onPress={() => void handleSubmit(onSubmit)()}
          testID="holiday-form-submit-btn"
        >
          <Button.Label>
            {isEdit ? t("common.actions.save") : t("common.actions.create")}
          </Button.Label>
        </Button>
      </BottomSheet.Footer>
    </BottomSheet>
  )
}
