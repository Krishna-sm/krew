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
import { useArchiveDepartmentMutation } from "../api/department-queries"
import type { DepartmentSummaryResponse } from "../types"

export interface ArchiveDepartmentSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  department: DepartmentSummaryResponse | null
  onSuccess?: () => void
  onConfirm?: (id: string, remark: string) => Promise<void> | void
  isSubmitting?: boolean
}

export function ArchiveDepartmentSheet({
  open,
  onOpenChange,
  department,
  onSuccess,
  onConfirm,
  isSubmitting,
}: ArchiveDepartmentSheetProps) {
  const { t } = useT()
  const archiveMutation = useArchiveDepartmentMutation()
  const [remark, setRemark] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [internalBusy, setInternalBusy] = React.useState(false)

  const isBusy = isSubmitting ?? (archiveMutation.isPending || internalBusy)

  if (!department) return null

  const hasMembers = (department.memberCount ?? 0) > 0

  if (hasMembers) {
    return (
      <Alert
        open={open}
        onOpenChange={onOpenChange}
        brand={
          <View className="size-12 items-center justify-center rounded-full bg-status-rejected-bg">
            <Icon name="WarningCircle" size={24} color="status-rejected" />
          </View>
        }
        title={t("department.archive.warningTitle")}
        description={t("department.archive.warningMessage", {
          count: department.memberCount,
        })}
        actions={[
          {
            children: t("department.archive.cancel"),
            variant: "secondary",
            onPress: () => onOpenChange(false),
            testID: "archive-department-warning-dismiss-btn",
          },
        ]}
        testID="archive-department-warning-alert"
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
    const trimmed = remark.trim()
    if (trimmed.length < 2) {
      setError(t("department.archive.remarkDescription"))
      return
    }

    Keyboard.dismiss()
    setInternalBusy(true)
    setError(null)
    try {
      if (onConfirm) {
        await onConfirm(department.id, trimmed)
      } else {
        await archiveMutation.mutateAsync({
          id: department.id,
          input: { remark: trimmed },
        })
        toast.success(t("department.toast.archived"), { position: "top" })
      }
      handleClose(false)
      onSuccess?.()
    } catch (err: unknown) {
      const message =
        (err as { message?: string })?.message ||
        t("department.toast.archiveFailed")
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
          <BottomSheet.Title>{department.name}</BottomSheet.Title>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            {department.code}
          </Typography>
        </View>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <View className="gap-4 pb-2">
          <Typography variant="body-14" color="text">
            {t("department.archive.explanation")}
          </Typography>

          <Field invalid={Boolean(error)}>
            <Field.Label required>
              {t("department.archive.remarkLabel")}
            </Field.Label>
            <Field.Description>
              {t("department.archive.remarkDescription")}
            </Field.Description>
            <Input
              value={remark}
              onChangeText={(text) => {
                setError(null)
                setRemark(text)
              }}
              placeholder={t("department.archive.remarkPlaceholder")}
              multiline
              numberOfLines={3}
              maxLength={500}
              showCount
              wrapperClassName="h-24"
              testID="archive-department-remark-input"
            />
            {error ? <Field.Error>{error}</Field.Error> : null}
          </Field>
        </View>
      </BottomSheet.Body>

      <BottomSheet.Footer className="border-t-0 border-transparent">
        <Button
          variant="secondary"
          className="flex-1"
          disabled={isBusy}
          onPress={() => handleClose(false)}
          testID="archive-department-cancel-btn"
        >
          <Button.Label>{t("department.archive.cancel")}</Button.Label>
        </Button>
        <Button
          variant="destructive"
          className="flex-1"
          loading={isBusy}
          onPress={handleArchiveSubmit}
          testID="archive-department-submit-btn"
        >
          <Button.Label>
            {isBusy
              ? t("department.archive.submitting")
              : t("department.archive.submit")}
          </Button.Label>
        </Button>
      </BottomSheet.Footer>
    </BottomSheet>
  )
}
