import { isAbortError } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { Alert } from "@krew/ui-native/components/alert"
import { Icon } from "@krew/ui-native/components/icon"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"
import { View } from "react-native"

import { useUnarchiveDepartmentMutation } from "../api/department-queries"
import type { DepartmentSummaryResponse } from "../types"

export interface RestoreDepartmentAlertProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  department: DepartmentSummaryResponse | null
  onSuccess?: () => void
  onConfirm?: (id: string) => Promise<void> | void
  isSubmitting?: boolean
}

export function RestoreDepartmentAlert({
  open,
  onOpenChange,
  department,
  onSuccess,
  onConfirm,
  isSubmitting,
}: RestoreDepartmentAlertProps) {
  const { t } = useT()
  const unarchiveMutation = useUnarchiveDepartmentMutation()
  const [internalBusy, setInternalBusy] = React.useState(false)

  const isBusy = isSubmitting ?? (unarchiveMutation.isPending || internalBusy)

  if (!department) return null

  const handleConfirmRestore = async () => {
    setInternalBusy(true)
    try {
      if (onConfirm) {
        await onConfirm(department.id)
      } else {
        await unarchiveMutation.mutateAsync(department.id)
        toast.success(t("department.toast.unarchived"), { position: "top" })
      }
      onOpenChange(false)
      onSuccess?.()
    } catch (err: unknown) {
      if (isAbortError(err)) return
      const message =
        (err as { message?: string })?.message ||
        t("department.toast.unarchiveFailed")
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
      title={t("department.actions.unarchive")}
      description={t("department.actions.restoreConfirm", {
        name: department.name,
      })}
      dismissible={!isBusy}
      actions={[
        {
          children: t("common.actions.cancel"),
          variant: "secondary",
          onPress: () => onOpenChange(false),
          testID: "restore-department-cancel-btn",
          buttonProps: { disabled: isBusy },
        },
        {
          children: t("common.actions.restore"),
          variant: "primary",
          onPress: handleConfirmRestore,
          testID: "restore-department-confirm-btn",
          buttonProps: { loading: isBusy },
        },
      ]}
      testID="restore-department-alert"
    />
  )
}
