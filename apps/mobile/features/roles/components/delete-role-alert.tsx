import { getErrorMessage, isAbortError } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { Alert } from "@krew/ui-native/components/alert"
import { Icon } from "@krew/ui-native/components/icon"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"
import { View } from "react-native"

import type { DeleteRoleAlertProps } from "../types"

export function DeleteRoleAlert({
  open,
  onOpenChange,
  role,
  onConfirm,
  isDeleting = false,
}: DeleteRoleAlertProps) {
  const { t } = useT()
  const [internalBusy, setInternalBusy] = React.useState(false)

  const isBusy = isDeleting || internalBusy

  if (!role) return null

  const hasMembers = (role.memberCount ?? 0) > 0

  const handleConfirmDelete = async () => {
    if (hasMembers) return
    setInternalBusy(true)
    try {
      await onConfirm(role.id)
      onOpenChange(false)
    } catch (err: unknown) {
      if (isAbortError(err)) return
      toast.error(getErrorMessage(err, t("role.notifications.error")), {
        position: "top",
      })
    } finally {
      setInternalBusy(false)
    }
  }

  const description = hasMembers
    ? `${t("role.deleteModal.description", { name: role.name })}\n\n⚠️ ${t("role.deleteModal.hasMembersWarning", { count: role.memberCount })}`
    : t("role.deleteModal.description", { name: role.name })

  return (
    <Alert
      open={open}
      onOpenChange={onOpenChange}
      brand={
        <View className="size-12 items-center justify-center rounded-full bg-status-rejected-bg">
          <Icon name="WarningCircle" size={24} color="status-rejected" />
        </View>
      }
      title={t("role.deleteModal.title")}
      description={description}
      dismissible={!isBusy}
      actions={[
        {
          children: t("common.actions.cancel"),
          variant: "secondary",
          onPress: () => onOpenChange(false),
          testID: "delete-role-cancel-btn",
          buttonProps: { disabled: isBusy },
        },
        {
          children: t("common.actions.delete"),
          variant: "destructive",
          onPress: handleConfirmDelete,
          testID: "delete-role-confirm-btn",
          buttonProps: {
            loading: isBusy,
            disabled: isBusy || hasMembers,
          },
        },
      ]}
      testID="delete-role-alert"
    />
  )
}
