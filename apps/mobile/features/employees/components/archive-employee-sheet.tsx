import { isAbortError } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { Alert } from "@krew/ui-native/components/alert"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { Field } from "@krew/ui-native/components/field"
import { Icon } from "@krew/ui-native/components/icon"
import { Input } from "@krew/ui-native/components/input"
import { toast } from "@krew/ui-native/components/toast"
import { Typography } from "@krew/ui-native/components/typography"
import * as React from "react"
import { Keyboard, View } from "react-native"

import { authClient } from "@/lib/auth-client"

import { useArchiveEmployeeMutation } from "../api/employee-queries"
import type { ArchiveEmployeeSheetProps } from "../types"

export function ArchiveEmployeeSheet({
  open,
  onOpenChange,
  employee,
  onSuccess,
  onConfirm,
  isSubmitting,
}: ArchiveEmployeeSheetProps) {
  const { t } = useT()
  const { data: session } = authClient.useSession()
  const archiveMutation = useArchiveEmployeeMutation()
  const [remark, setRemark] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [internalBusy, setInternalBusy] = React.useState(false)

  const isBusy = isSubmitting ?? (archiveMutation.isPending || internalBusy)

  if (!employee) return null

  const isSelf = session?.user?.id === employee.id

  if (isSelf) {
    return (
      <Alert
        open={open}
        onOpenChange={onOpenChange}
        brand={
          <View className="size-12 items-center justify-center rounded-full bg-status-rejected-bg">
            <Icon name="WarningCircle" size={24} color="status-rejected" />
          </View>
        }
        title={t("employee.errors.cannotArchiveSelf")}
        description={t("employee.archive.description", {
          name: employee.name,
        })}
        actions={[
          {
            children: t("common.actions.cancel"),
            variant: "secondary",
            onPress: () => onOpenChange(false),
            testID: "archive-employee-self-dismiss-btn",
          },
        ]}
        testID="archive-employee-self-alert"
      />
    )
  }

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      Keyboard.dismiss()
      setRemark("")
      setError(null)
    }
    onOpenChange(nextOpen)
  }

  const handleArchiveSubmit = async () => {
    Keyboard.dismiss()
    setInternalBusy(true)
    setError(null)
    const trimmed = remark.trim() || undefined

    try {
      if (onConfirm) {
        await onConfirm(employee.id, trimmed)
      } else {
        await archiveMutation.mutateAsync({
          id: employee.id,
          input: trimmed ? { remark: trimmed } : undefined,
        })
        toast.success(
          t("employee.notifications.archived", { name: employee.name }),
          { position: "top" }
        )
      }
      handleClose(false)
      onSuccess?.()
    } catch (err: unknown) {
      if (isAbortError(err)) return
      const apiErr = err as { code?: string; message?: string }
      let message = apiErr?.message || t("employee.notifications.archiveFailed")
      if (apiErr?.code === "CANNOT_ARCHIVE_SELF") {
        message = t("employee.errors.cannotArchiveSelf")
      } else if (apiErr?.code === "CANNOT_ARCHIVE_SUPER_ADMIN") {
        message = t("employee.errors.cannotArchiveSuperAdmin")
      } else if (apiErr?.code === "EMPLOYEE_ALREADY_ARCHIVED") {
        message = t("employee.errors.alreadyArchived")
      }
      toast.error(message, { position: "top" })
      setError(message)
    } finally {
      setInternalBusy(false)
    }
  }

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
          <BottomSheet.Title>{t("employee.archive.title")}</BottomSheet.Title>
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
          {error && (
            <View className="flex-row items-center gap-2 rounded-card bg-status-rejected-bg p-3">
              <Icon name="WarningCircle" size={16} color="status-rejected" />
              <Typography
                variant="caption-12"
                color="status-rejected"
                className="flex-1"
              >
                {error}
              </Typography>
            </View>
          )}

          <Typography variant="body-14" color="text">
            {t("employee.archive.description", { name: employee.name })}
          </Typography>

          <Field>
            <Field.Label>{t("employee.archive.remarkLabel")}</Field.Label>
            <Field.Description>
              {t("employee.archive.remarkDescription")}
            </Field.Description>
            <Input
              value={remark}
              onChangeText={(text) => {
                setError(null)
                setRemark(text)
              }}
              placeholder={t("employee.archive.remarkPlaceholder")}
              multiline
              numberOfLines={3}
              maxLength={500}
              showCount
              wrapperClassName="h-24"
              testID="archive-employee-remark-input"
            />
          </Field>
        </View>
      </BottomSheet.Body>

      <BottomSheet.Footer className="border-t-0 border-transparent">
        <Button
          variant="secondary"
          className="flex-1"
          disabled={isBusy}
          onPress={() => handleClose(false)}
          testID="archive-employee-cancel-btn"
        >
          <Button.Label>{t("common.actions.cancel")}</Button.Label>
        </Button>
        <Button
          variant="destructive"
          className="flex-1"
          loading={isBusy}
          onPress={handleArchiveSubmit}
          testID="archive-employee-submit-btn"
        >
          <Button.Label>{t("common.actions.archive")}</Button.Label>
        </Button>
      </BottomSheet.Footer>
    </BottomSheet>
  )
}
