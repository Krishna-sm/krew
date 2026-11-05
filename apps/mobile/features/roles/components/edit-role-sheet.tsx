import {
  updateRoleSchema,
  type UpdateRoleInput,
} from "@krew/contracts-access-control"
import { getErrorMessage } from "@krew/infra/api-error"
import { createZodResolver } from "@krew/infra/forms"
import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { Field } from "@krew/ui-native/components/field"
import { Icon } from "@krew/ui-native/components/icon"
import { Input } from "@krew/ui-native/components/input"
import { Typography } from "@krew/ui-native/components/typography"
import * as React from "react"
import { Controller, useForm } from "react-hook-form"
import { View } from "react-native"
import type { EditRoleSheetProps } from "../types"

export function EditRoleSheet({
  open,
  onOpenChange,
  role,
  onSubmit,
  isSubmitting = false,
}: EditRoleSheetProps) {
  const { t } = useT()
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [internalSubmitting, setInternalSubmitting] = React.useState(false)

  const messages = React.useMemo(
    () => ({
      name: {
        required: t("role.editModal.errors.nameRequired"),
        tooShort: t("role.editModal.errors.nameMin"),
        tooLong: t("role.editModal.errors.nameMax"),
        invalid: t("role.editModal.errors.nameMin"),
      },
    }),
    [t]
  )

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateRoleInput>({
    mode: "all",
    resolver: React.useMemo(
      () => createZodResolver(updateRoleSchema, messages),
      [messages]
    ),
    values: role ? { name: role.name } : undefined,
    defaultValues: {
      name: role?.name ?? "",
    },
  })

  const isBusy = isSubmitting || internalSubmitting

  const handleClose = React.useCallback(
    (nextOpen: boolean) => {
      if (isBusy) return
      if (!nextOpen) {
        setServerError(null)
      }
      onOpenChange(nextOpen)
    },
    [isBusy, onOpenChange]
  )

  const onValidSubmit = async (data: UpdateRoleInput) => {
    if (!role) return
    setServerError(null)
    setInternalSubmitting(true)
    try {
      await onSubmit(role.id, data)
      handleClose(false)
    } catch (err: unknown) {
      setServerError(
        getErrorMessage(err, t("role.editModal.errors.nameRequired"))
      )
    } finally {
      setInternalSubmitting(false)
    }
  }

  if (!role) return null

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      snapPoints={["50%"]}
      dismissible={!isBusy}
    >
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />

      <BottomSheet.Header>
        <View className="flex-1 pr-2">
          <BottomSheet.Title>{t("role.editModal.title")}</BottomSheet.Title>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            {t("role.editModal.description")}
          </Typography>
        </View>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <View className="gap-4 pb-2">
          {serverError ? (
            <View
              className="flex-row items-center gap-2 rounded-button bg-status-rejected-bg px-3.5 py-2.5"
              testID="edit-role-server-error"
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
            <Field.Label required>{t("role.editModal.nameLabel")}</Field.Label>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  testID="edit-role-name-input"
                  placeholder={t("role.editModal.namePlaceholder")}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  editable={!isBusy}
                  autoCapitalize="words"
                  autoFocus
                />
              )}
            />
            {errors.name?.message ? (
              <Field.Error>{errors.name.message}</Field.Error>
            ) : null}
          </Field>
        </View>
      </BottomSheet.Body>

      <BottomSheet.Footer>
        <View className="w-full flex-row gap-3">
          <Button
            variant="ghost"
            size="md"
            className="flex-1"
            onPress={() => handleClose(false)}
            disabled={isBusy}
            testID="edit-role-cancel-button"
          >
            {t("role.editModal.cancel")}
          </Button>

          <Button
            variant="primary"
            size="md"
            className="flex-1"
            onPress={() => {
              void handleSubmit(onValidSubmit)()
            }}
            loading={isBusy}
            disabled={isBusy}
            testID="edit-role-submit-button"
          >
            {isBusy
              ? t("role.editModal.submitting")
              : t("role.editModal.submit")}
          </Button>
        </View>
      </BottomSheet.Footer>
    </BottomSheet>
  )
}
