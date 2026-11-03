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
import { useCreateDepartmentForm } from "../hooks/use-create-department-form"

export interface CreateDepartmentSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit?: (data: CreateDepartmentInput) => Promise<void> | void
  isSubmitting?: boolean
}

export function CreateDepartmentSheet({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
}: CreateDepartmentSheetProps) {
  const { t } = useT()

  const {
    control,
    errors,
    serverError,
    setServerError,
    clearErrors,
    isBusy,
    handleClose,
    handleFormSubmit,
    codeInputRef,
    descInputRef,
  } = useCreateDepartmentForm({
    open,
    onOpenChange,
    onSubmit,
    isSubmitting,
  })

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
        <BottomSheet.Title>{t("department.create.title")}</BottomSheet.Title>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <View className="gap-4 pb-2">
          {serverError ? (
            <View
              className="flex-row items-center gap-2 rounded-button bg-status-rejected-bg px-3.5 py-2.5"
              testID="create-department-server-error"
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
              {t("department.create.nameLabel")}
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
                  placeholder={t("department.create.namePlaceholder")}
                  returnKeyType="next"
                  onSubmitEditing={() => codeInputRef.current?.focus()}
                  blurOnSubmit={false}
                  autoCapitalize="words"
                  testID="create-department-name-input"
                />
              )}
            />
            {errors.name?.message ? (
              <Field.Error>{errors.name.message}</Field.Error>
            ) : null}
          </Field>

          <Field invalid={Boolean(errors.code)}>
            <Field.Label required>
              {t("department.create.codeLabel")}
            </Field.Label>
            <Field.Description>
              {t("department.create.codeDescription")}
            </Field.Description>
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
                  placeholder={t("department.create.codePlaceholder")}
                  returnKeyType="next"
                  onSubmitEditing={() => descInputRef.current?.focus()}
                  blurOnSubmit={false}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={10}
                  testID="create-department-code-input"
                />
              )}
            />
            {errors.code?.message ? (
              <Field.Error>{errors.code.message}</Field.Error>
            ) : null}
          </Field>

          <Field required={false} invalid={Boolean(errors.description)}>
            <Field.Label optional={false}>
              {t("department.create.descriptionLabel")}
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
                  placeholder={t("department.create.descriptionPlaceholder")}
                  multiline
                  numberOfLines={4}
                  maxLength={500}
                  showCount
                  wrapperClassName="h-28"
                  returnKeyType="default"
                  testID="create-department-description-input"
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
          testID="create-department-cancel-btn"
        >
          <Button.Label>{t("department.create.cancel")}</Button.Label>
        </Button>
        <Button
          variant="primary"
          className="flex-1"
          loading={isBusy}
          onPress={handleFormSubmit}
          testID="create-department-submit-btn"
        >
          <Button.Label>
            {isBusy
              ? t("department.create.submitting")
              : t("department.create.submit")}
          </Button.Label>
        </Button>
      </BottomSheet.Footer>
    </BottomSheet>
  )
}
