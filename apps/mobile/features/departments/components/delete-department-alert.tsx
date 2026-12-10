import { getErrorMessage, isAbortError } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { Alert } from "@krew/ui-native/components/alert"
import { Icon } from "@krew/ui-native/components/icon"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"
import { View } from "react-native"

import { useDeleteDepartmentMutation } from "../api/department-queries"
import type { DeleteDepartmentAlertProps } from "../types"

export function DeleteDepartmentAlert({
  open,
  onOpenChange,
  department,
  onSuccess,
  onConfirm,
  isSubmitting,
}: DeleteDepartmentAlertProps) {
  const { t } = useT()
  const deleteMutation = useDeleteDepartmentMutation()
  const [internalBusy, setInternalBusy] = React.useState(false)

  const isBusy = isSubmitting ?? (deleteMutation.isPending || internalBusy)

  if (!department) return null

  const memberCount = department.memberCount ?? 0
  const hasMembers = memberCount > 0

  const handleConfirmDelete = async () => {
    if (hasMembers) return
    setInternalBusy(true)
    try {
      if (onConfirm) {
        await onConfirm(department.id)
      } else {
        await deleteMutation.mutateAsync(department.id)
        toast.success(t("department.toast.deleted"), { position: "top" })
      }
      onOpenChange(false)
      onSuccess?.()
    } catch (err: unknown) {
      if (isAbortError(err)) return
      toast.error(getErrorMessage(err, t("department.toast.deleteFailed")), {
        position: "top",
      })
    } finally {
      setInternalBusy(false)
    }
  }

  const description = hasMembers
    ? `${t("department.delete.description", { name: department.name })}\n\n⚠️ ${t("department.delete.hasMembersWarning", { count: memberCount })}`
    : t("department.delete.description", { name: department.name })

  return (
    <Alert
      open={open}
      onOpenChange={onOpenChange}
      brand={
        <View className="size-12 items-center justify-center rounded-full bg-status-rejected-bg">
          <Icon name="WarningCircle" size={24} color="status-rejected" />
        </View>
      }
      title={t("department.delete.title")}
      description={description}
      dismissible={!isBusy}
      actions={[
        {
          children: t("common.actions.cancel"),
          variant: "secondary",
          onPress: () => onOpenChange(false),
          testID: "delete-department-cancel-btn",
          buttonProps: { disabled: isBusy },
        },
        {
          children: t("common.actions.delete"),
          variant: "destructive",
          onPress: handleConfirmDelete,
          testID: "delete-department-confirm-btn",
          buttonProps: {
            loading: isBusy,
            disabled: isBusy || hasMembers,
          },
        },
      ]}
      testID="delete-department-alert"
    />
  )
}
