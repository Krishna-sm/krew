import {
  employeeFormMessages,
  updateEmployeeSchema,
  type UpdateEmployeeInput,
} from "@krew/contracts-employee"
import { getErrorMessage } from "@krew/infra/api-error"
import { createZodResolver } from "@krew/infra/forms"
import {
  COUNTRIES,
  getCountryByPhone,
  normalizeToE164,
  parsePhone,
  toNationalNumber,
  type SupportedCountryCode,
} from "@krew/infra/phoneNumber"
import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { CountryPicker } from "@krew/ui-native/components/country-picker"
import { Field } from "@krew/ui-native/components/field"
import { Icon } from "@krew/ui-native/components/icon"
import { Input } from "@krew/ui-native/components/input"
import { toast } from "@krew/ui-native/components/toast"
import { Typography } from "@krew/ui-native/components/typography"
import * as React from "react"
import { Controller, useForm } from "react-hook-form"
import { Keyboard, View } from "react-native"
import { useUpdateEmployeeMutation } from "../api/employee-queries"
import type { EmployeeIdentity } from "../types"

export interface EditEmployeeSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee: (EmployeeIdentity & { phoneNumber?: string; email?: string }) | null
  onSuccess?: () => void
  onSubmit?: (id: string, input: UpdateEmployeeInput) => Promise<void> | void
  isSubmitting?: boolean
}

export function EditEmployeeSheet({
  open,
  onOpenChange,
  employee,
  onSuccess,
  onSubmit,
  isSubmitting = false,
}: EditEmployeeSheetProps) {
  const { t } = useT()
  const updateMutation = useUpdateEmployeeMutation()
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [internalSubmitting, setInternalSubmitting] = React.useState(false)

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<UpdateEmployeeInput>({
    mode: "all",
    resolver: React.useMemo(
      () => createZodResolver(updateEmployeeSchema, employeeFormMessages),
      []
    ),
    values: employee
      ? {
          name: employee.name,
          phoneNumber: employee.phoneNumber ?? "",
          email: employee.email ?? "",
        }
      : undefined,
    defaultValues: {
      name: employee?.name ?? "",
      phoneNumber: employee?.phoneNumber ?? "",
      email: employee?.email ?? "",
    },
  })

  const [prevEmployeeId, setPrevEmployeeId] = React.useState(employee?.id)
  const initialPhone = parsePhone(employee?.phoneNumber)
  const [country, setCountry] = React.useState<SupportedCountryCode>(
    initialPhone.country
  )
  const [nationalNumber, setNationalNumber] = React.useState(
    initialPhone.national
  )

  if (employee && employee.id !== prevEmployeeId) {
    setPrevEmployeeId(employee.id)
    setCountry(initialPhone.country)
    setNationalNumber(initialPhone.national)
  }

  const handleCountryChange = React.useCallback(
    (nextCountry: SupportedCountryCode) => {
      setCountry(nextCountry)
      const e164 = nationalNumber.trim()
        ? normalizeToE164(nationalNumber, nextCountry)
        : ""
      setValue("phoneNumber", e164, { shouldValidate: true })
    },
    [nationalNumber, setValue]
  )

  const handlePhoneChange = React.useCallback(
    (text: string) => {
      let targetCountry = country
      if (text.trim().startsWith("+")) {
        const matched = getCountryByPhone(text)
        if (matched) {
          targetCountry = matched.code
          setCountry(matched.code)
        }
      }
      const national = toNationalNumber(text, targetCountry)
      setNationalNumber(national)
      const e164 = national ? normalizeToE164(national, targetCountry) : ""
      setValue("phoneNumber", e164, { shouldValidate: true })
    },
    [country, setValue]
  )

  const isBusy = isSubmitting || internalSubmitting || updateMutation.isPending

  const handleClose = React.useCallback(
    (nextOpen: boolean) => {
      if (isBusy) return
      if (!nextOpen) {
        Keyboard.dismiss()
        setServerError(null)
      }
      onOpenChange(nextOpen)
    },
    [isBusy, onOpenChange]
  )

  const onValidSubmit = async (data: UpdateEmployeeInput) => {
    if (!employee) return
    Keyboard.dismiss()
    setServerError(null)
    setInternalSubmitting(true)
    try {
      if (onSubmit) {
        await onSubmit(employee.id, data)
      } else {
        const res = await updateMutation.mutateAsync({
          id: employee.id,
          input: data,
        })
        toast.success(t("employee.notifications.updated", { name: res.name }), {
          position: "top",
        })
      }
      handleClose(false)
      onSuccess?.()
    } catch (err: unknown) {
      const message = getErrorMessage(err, t("employee.edit.title"))
      toast.error(message, { position: "top" })
      setServerError(message)
    } finally {
      setInternalSubmitting(false)
    }
  }

  if (!employee) return null

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      snapPoints={["65%"]}
      dismissible={!isBusy}
    >
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />

      <BottomSheet.Header>
        <View className="flex-1 pr-2">
          <BottomSheet.Title>{t("employee.edit.title")}</BottomSheet.Title>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
            numberOfLines={1}
          >
            {employee.name}
          </Typography>
        </View>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <View className="gap-4 pb-2">
          {serverError ? (
            <View
              className="flex-row items-center gap-2 rounded-card bg-status-rejected-bg p-3"
              testID="edit-employee-server-error"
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

          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Field invalid={Boolean(errors.name)}>
                <Field.Label required>
                  {t("employee.create.nameLabel")}
                </Field.Label>
                <Input
                  value={value ?? ""}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder={t("employee.create.namePlaceholder")}
                  autoCapitalize="words"
                  autoComplete="name"
                  testID="edit-employee-name-input"
                />
                {errors.name?.message ? (
                  <Field.Error>{errors.name.message}</Field.Error>
                ) : null}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="phoneNumber"
            render={() => (
              <Field invalid={Boolean(errors.phoneNumber)}>
                <Field.Label required>
                  {t("employee.create.phoneLabel")}
                </Field.Label>
                <CountryPicker
                  value={country}
                  onValueChange={handleCountryChange}
                >
                  <View className="flex-row items-center gap-2">
                    <CountryPicker.Trigger
                      variant="secondary"
                      size="md"
                      className="h-[48px] min-h-[48px] px-3 flex-row items-center gap-1.5"
                      testID="edit-employee-country-trigger"
                    >
                      {({ selectedCountry }) => (
                        <View className="flex-row items-center gap-1.5">
                          <Typography variant="body-14">
                            {selectedCountry?.flag}
                          </Typography>
                          <Typography variant="body-14-medium" color="text">
                            {selectedCountry?.dial}
                          </Typography>
                          <Icon name="CaretDown" size={14} color="text-muted" />
                        </View>
                      )}
                    </CountryPicker.Trigger>

                    <View className="flex-1">
                      <Input
                        value={nationalNumber}
                        onChangeText={handlePhoneChange}
                        placeholder={
                          COUNTRIES[country]?.placeholder ?? "98765 43210"
                        }
                        keyboardType="phone-pad"
                        autoComplete="tel-national"
                        testID="edit-employee-phone-input"
                      />
                    </View>
                  </View>

                  <CountryPicker.Content
                    title={t("employee.create.phoneLabel")}
                  >
                    <CountryPicker.List />
                  </CountryPicker.Content>
                </CountryPicker>
                {errors.phoneNumber?.message ? (
                  <Field.Error>{errors.phoneNumber.message}</Field.Error>
                ) : null}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Field invalid={Boolean(errors.email)}>
                <Field.Label required>
                  {t("employee.create.emailLabel")}
                </Field.Label>
                <Input
                  value={value ?? ""}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder={t("employee.create.emailPlaceholder")}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  testID="edit-employee-email-input"
                />
                {errors.email?.message ? (
                  <Field.Error>{errors.email.message}</Field.Error>
                ) : null}
              </Field>
            )}
          />
        </View>
      </BottomSheet.Body>

      <BottomSheet.Footer className="border-t-0 border-transparent">
        <Button
          variant="secondary"
          className="flex-1"
          disabled={isBusy}
          onPress={() => handleClose(false)}
          testID="edit-employee-cancel-btn"
        >
          <Button.Label>{t("common.actions.cancel")}</Button.Label>
        </Button>
        <Button
          variant="primary"
          className="flex-1"
          loading={isBusy}
          onPress={() => void handleSubmit(onValidSubmit)()}
          testID="edit-employee-submit-btn"
        >
          <Button.Label>{t("common.actions.save")}</Button.Label>
        </Button>
      </BottomSheet.Footer>
    </BottomSheet>
  )
}
