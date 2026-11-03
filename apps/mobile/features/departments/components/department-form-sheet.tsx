import { type CreateDepartmentInput } from "@krew/contracts-department"
import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { Field } from "@krew/ui-native/components/field"
import { Icon } from "@krew/ui-native/components/icon"
import { Input } from "@krew/ui-native/components/input"
import { Typography } from "@krew/ui-native/components/typography"
import { Controller } from "react-hook-form"
import { View } from "react-native"
import { useDepartmentForm } from "../hooks/use-department-form"
import type { DepartmentSummaryResponse } from "../types"

export interface DepartmentFormSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  department?: DepartmentSummaryResponse | null
  onSubmit?: (data: CreateDepartmentInput) => Promise<void> | void
  isSubmitting?: boolean
  testIDPrefix?: string
}

export function DepartmentFormSheet({
  open,
  onOpenChange,
  department,
  onSubmit,
  isSubmitting,
  testIDPrefix,
}: DepartmentFormSheetProps) {
  const { t } = useT()

  const {
    control,
    errors,
    serverError,
    setServerError,
    clearErrors,
    isBusy,
    isEdit,
    title,
    submitLabel,
    handleClose,
    handleFormSubmit,
    codeInputRef,
    descInputRef,
  } = useDepartmentForm({
    open,
    onOpenChange,
    department,
    onSubmit,
    isSubmitting,
  })

  const prefix =
    testIDPrefix ?? (isEdit ? "edit-department" : "create-department")

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      snapPoints={["88%"]}
      dismissible={!isBusy}
    >
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />

      <BottomSheet.Header>
        <BottomSheet.Title>{title}</BottomSheet.Title>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <View className="gap-4 pb-2">
          {serverError ? (
            <View
              className="flex-row items-center gap-2 rounded-button bg-status-rejected-bg px-3.5 py-2.5"
              testID={`${prefix}-server-error`}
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
            <Field.Label required>
              {isEdit
                ? t("department.edit.nameLabel")
                : t("department.create.nameLabel")}
            </Field.Label>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value, ref } }) => (
                <Input
                  ref={ref}
                  value={value}
                  onChangeText={(text) => {
                    clearErrors("name")
                    setServerError(null)
                    onChange(text)
                  }}
                  onBlur={onBlur}
                  placeholder={
                    isEdit
                      ? t("department.edit.namePlaceholder")
                      : t("department.create.namePlaceholder")
                  }
                  returnKeyType="next"
                  onSubmitEditing={() => codeInputRef.current?.focus()}
                  blurOnSubmit={false}
                  autoCapitalize="words"
                  testID={`${prefix}-name-input`}
                />
              )}
            />
            {errors.name?.message ? (
              <Field.Error>{errors.name.message}</Field.Error>
            ) : null}
          </Field>

          <Field invalid={Boolean(errors.code)}>
            <Field.Label required>
              {isEdit
                ? t("department.edit.codeLabel")
                : t("department.create.codeLabel")}
            </Field.Label>
            {!isEdit ? (
              <Field.Description>
                {t("department.create.codeDescription")}
              </Field.Description>
            ) : null}
            <Controller
              control={control}
              name="code"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  ref={codeInputRef}
                  value={value}
                  onChangeText={(text) => {
                    clearErrors("code")
                    setServerError(null)
                    onChange(text.toUpperCase())
                  }}
                  onBlur={onBlur}
                  placeholder={
                    isEdit
                      ? t("department.edit.codePlaceholder")
                      : t("department.create.codePlaceholder")
                  }
                  returnKeyType="next"
                  onSubmitEditing={() => descInputRef.current?.focus()}
                  blurOnSubmit={false}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={10}
                  testID={`${prefix}-code-input`}
                />
              )}
            />
            {errors.code?.message ? (
              <Field.Error>{errors.code.message}</Field.Error>
            ) : null}
          </Field>

          <Field required={false} invalid={Boolean(errors.description)}>
            <Field.Label optional={false}>
              {isEdit
                ? t("department.edit.descriptionLabel")
                : t("department.create.descriptionLabel")}
            </Field.Label>
            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  ref={descInputRef}
                  value={value ?? ""}
                  onChangeText={(text) => {
                    clearErrors("description")
                    setServerError(null)
                    onChange(text)
                  }}
                  onBlur={onBlur}
                  placeholder={
                    isEdit
                      ? t("department.edit.descriptionPlaceholder")
                      : t("department.create.descriptionPlaceholder")
                  }
                  multiline
                  numberOfLines={4}
                  maxLength={500}
                  showCount
                  wrapperClassName="h-28"
                  returnKeyType="default"
                  testID={`${prefix}-description-input`}
                />
              )}
            />
            {errors.description?.message ? (
              <Field.Error>{errors.description.message}</Field.Error>
            ) : null}
          </Field>
        </View>
      </BottomSheet.Body>

      <BottomSheet.Footer className="border-t-0 border-transparent">
        <Button
          variant="secondary"
          className="flex-1"
          disabled={isBusy}
          onPress={() => handleClose(false)}
          testID={`${prefix}-cancel-btn`}
        >
          <Button.Label>
            {isEdit
              ? t("department.edit.cancel")
              : t("department.create.cancel")}
          </Button.Label>
        </Button>
        <Button
          variant="primary"
          className="flex-1"
          loading={isBusy}
          onPress={handleFormSubmit}
          testID={`${prefix}-submit-btn`}
        >
          <Button.Label>{submitLabel}</Button.Label>
        </Button>
      </BottomSheet.Footer>
    </BottomSheet>
  )
}
