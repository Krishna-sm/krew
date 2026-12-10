import { getErrorMessage, isAbortError } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { Alert } from "@krew/ui-native/components/alert"
import { Icon } from "@krew/ui-native/components/icon"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"
import { View } from "react-native"

import { useDeleteEmployeeMutation } from "../api/employee-queries"
import type { DeleteEmployeeAlertProps } from "../types"

export function DeleteEmployeeAlert({
  open,
  onOpenChange,
  employee,
  onSuccess,
  onConfirm,
  isSubmitting,
}: DeleteEmployeeAlertProps) {
  const { t } = useT()
  const deleteMutation = useDeleteEmployeeMutation()
  const [internalBusy, setInternalBusy] = React.useState(false)

  const isBusy = isSubmitting ?? (deleteMutation.isPending || internalBusy)

  if (!employee) return null

  const handleConfirmDelete = async () => {
    setInternalBusy(true)
    try {
      if (onConfirm) {
        await onConfirm(employee.id)
      } else {
        await deleteMutation.mutateAsync(employee.id)
        toast.success(
          t("employee.notifications.deleted", { name: employee.name }),
          { position: "top" }
        )
      }
      onOpenChange(false)
      onSuccess?.()
    } catch (err: unknown) {
      if (isAbortError(err)) return
      toast.error(
        getErrorMessage(
          err,
          t("employee.notifications.deleteFailed", { name: employee.name })
        ),
        { position: "top" }
      )
    } finally {
      setInternalBusy(false)
    }
  }

  const description = t("employee.delete.description", { name: employee.name })

  return (
    <Alert
      open={open}
      onOpenChange={onOpenChange}
      brand={
        <View className="size-12 items-center justify-center rounded-full bg-status-rejected-bg">
          <Icon name="WarningCircle" size={24} color="status-rejected" />
        </View>
      }
      title={t("employee.delete.title")}
      description={description}
      dismissible={!isBusy}
      actions={[
        {
          children: t("common.actions.cancel"),
          variant: "secondary",
          onPress: () => onOpenChange(false),
          testID: "delete-employee-cancel-btn",
          buttonProps: { disabled: isBusy },
        },
        {
          children: t("common.actions.delete"),
          variant: "destructive",
          onPress: handleConfirmDelete,
          testID: "delete-employee-confirm-btn",
          buttonProps: {
            loading: isBusy,
            disabled: isBusy,
          },
        },
      ]}
      testID="delete-employee-alert"
    />
  )
}
