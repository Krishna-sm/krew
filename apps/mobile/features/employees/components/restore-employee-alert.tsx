import { isAbortError } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { Alert } from "@krew/ui-native/components/alert"
import { Icon } from "@krew/ui-native/components/icon"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"
import { View } from "react-native"

import { useUnarchiveEmployeeMutation } from "../api/employee-queries"
import type { RestoreEmployeeAlertProps } from "../types"

export function RestoreEmployeeAlert({
  open,
  onOpenChange,
  employee,
  onSuccess,
  onConfirm,
  isSubmitting,
}: RestoreEmployeeAlertProps) {
  const { t } = useT()
  const unarchiveMutation = useUnarchiveEmployeeMutation()
  const [internalBusy, setInternalBusy] = React.useState(false)

  const isBusy = isSubmitting ?? (unarchiveMutation.isPending || internalBusy)

  if (!employee) return null

  const handleConfirmRestore = async () => {
    setInternalBusy(true)
    try {
      if (onConfirm) {
        await onConfirm(employee.id)
      } else {
        await unarchiveMutation.mutateAsync(employee.id)
        toast.success(
          t("employee.notifications.restored", { name: employee.name }),
          { position: "top" }
        )
      }
      onOpenChange(false)
      onSuccess?.()
    } catch (err: unknown) {
      if (isAbortError(err)) return
      const message =
        (err as { message?: string })?.message ||
        t("employee.notifications.restoreFailed")
      toast.error(message, { position: "top" })
    } finally {
      setInternalBusy(false)
    }
  }

  return (
    <Alert
      open={open}
      onOpenChange={onOpenChange}
      brand={
        <View className="size-12 items-center justify-center rounded-full bg-brand-soft">
          <Icon name="ArrowsClockwise" size={24} color="brand-text" />
        </View>
      }
      title={t("employee.restore.title")}
      description={t("employee.restore.description", {
        name: employee.name,
      })}
      dismissible={!isBusy}
      actions={[
        {
          children: t("common.actions.cancel"),
          variant: "secondary",
          onPress: () => onOpenChange(false),
          testID: "restore-employee-cancel-btn",
          buttonProps: { disabled: isBusy },
        },
        {
          children: t("common.actions.restore"),
          variant: "primary",
          onPress: handleConfirmRestore,
          testID: "restore-employee-confirm-btn",
          buttonProps: { loading: isBusy },
        },
      ]}
      testID="restore-employee-alert"
    />
  )
}
