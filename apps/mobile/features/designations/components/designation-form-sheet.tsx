import type {
  CreateDesignationInput,
  DesignationSummaryResponse,
} from "@krew/contracts-designation"
import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { Field } from "@krew/ui-native/components/field"
import { Icon } from "@krew/ui-native/components/icon"
import { Input } from "@krew/ui-native/components/input"
import { Typography } from "@krew/ui-native/components/typography"
import { Controller } from "react-hook-form"
import { View } from "react-native"

import { useDesignationForm } from "../hooks/use-designation-form"

export interface DesignationFormSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  departmentId?: string
  designation?: DesignationSummaryResponse | null
  onSubmit?: (data: CreateDesignationInput) => Promise<void> | void
  isSubmitting?: boolean
  testIDPrefix?: string
}

export function DesignationFormSheet({
  open,
  onOpenChange,
  departmentId,
  designation,
  onSubmit,
  isSubmitting,
  testIDPrefix,
}: DesignationFormSheetProps) {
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
    handleClose,
    handleFormSubmit,
    descInputRef,
  } = useDesignationForm({
    open,
    onOpenChange,
    departmentId,
    designation,
    onSubmit,
    isSubmitting,
  })

  const prefix =
    testIDPrefix ?? (isEdit ? "edit-designation" : "create-designation")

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
                ? t("designation.edit.nameLabel")
                : t("designation.create.nameLabel")}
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
                      ? t("designation.edit.namePlaceholder")
                      : t("designation.create.namePlaceholder")
                  }
                  returnKeyType="next"
                  onSubmitEditing={() => descInputRef.current?.focus()}
                  blurOnSubmit={false}
                  autoCapitalize="words"
                  autoFocus
                  testID={`${prefix}-name-input`}
                />
              )}
            />
            {errors.name?.message ? (
              <Field.Error>{errors.name.message}</Field.Error>
            ) : null}
          </Field>

          <Field required={false} invalid={Boolean(errors.description)}>
            <Field.Label optional={false}>
              {isEdit
                ? t("designation.edit.descriptionLabel")
                : t("designation.create.descriptionLabel")}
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
                      ? t("designation.edit.descriptionPlaceholder")
                      : t("designation.create.descriptionPlaceholder")
                  }
                  multiline
                  numberOfLines={3}
                  maxLength={500}
                  showCount
                  wrapperClassName="h-24"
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
          <Button.Label>{t("common.actions.cancel")}</Button.Label>
        </Button>
        <Button
          variant="primary"
          className="flex-1"
          loading={isBusy}
          onPress={handleFormSubmit}
          testID={`${prefix}-submit-btn`}
        >
          <Button.Label>
            {isEdit ? t("common.actions.save") : t("common.actions.create")}
          </Button.Label>
        </Button>
      </BottomSheet.Footer>
    </BottomSheet>
  )
}
