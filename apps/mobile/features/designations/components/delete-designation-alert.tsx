import { getErrorMessage, isAbortError } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { Alert } from "@krew/ui-native/components/alert"
import { Icon } from "@krew/ui-native/components/icon"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"
import { View } from "react-native"

import { useDeleteDesignationMutation } from "../api/designation-queries"
import type { DeleteDesignationAlertProps } from "../types"

export function DeleteDesignationAlert({
  open,
  onOpenChange,
  designation,
  onSuccess,
  onConfirm,
  isSubmitting,
}: DeleteDesignationAlertProps) {
  const { t } = useT()
  const deleteMutation = useDeleteDesignationMutation()
  const [internalBusy, setInternalBusy] = React.useState(false)

  const isBusy = isSubmitting ?? (deleteMutation.isPending || internalBusy)

  if (!designation) return null

  const memberCount = designation.headcount ?? 0
  const hasMembers = memberCount > 0

  const handleConfirmDelete = async () => {
    if (hasMembers) return
    setInternalBusy(true)
    try {
      if (onConfirm) {
        await onConfirm(designation.id)
      } else {
        await deleteMutation.mutateAsync(designation.id)
        toast.success(t("designation.toast.deleted"), { position: "top" })
      }
      onOpenChange(false)
      onSuccess?.()
    } catch (err: unknown) {
      if (isAbortError(err)) return
      toast.error(getErrorMessage(err, t("designation.toast.deleteFailed")), {
        position: "top",
      })
    } finally {
      setInternalBusy(false)
    }
  }

  const description = hasMembers
    ? `${t("designation.delete.description", { name: designation.name })}\n\n⚠️ ${t("designation.delete.hasMembersWarning", { count: memberCount })}`
    : t("designation.delete.description", { name: designation.name })

  return (
    <Alert
      open={open}
      onOpenChange={onOpenChange}
      brand={
        <View className="size-12 items-center justify-center rounded-full bg-status-rejected-bg">
          <Icon name="WarningCircle" size={24} color="status-rejected" />
        </View>
      }
      title={t("designation.delete.title")}
      description={description}
      dismissible={!isBusy}
      actions={[
        {
          children: t("common.actions.cancel"),
          variant: "secondary",
          onPress: () => onOpenChange(false),
          testID: "delete-designation-cancel-btn",
          buttonProps: { disabled: isBusy },
        },
        {
          children: t("common.actions.delete"),
          variant: "destructive",
          onPress: handleConfirmDelete,
          testID: "delete-designation-confirm-btn",
          buttonProps: {
            loading: isBusy,
            disabled: isBusy || hasMembers,
          },
        },
      ]}
      testID="delete-designation-alert"
    />
  )
}
