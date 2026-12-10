import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import { isAbortError } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { Alert } from "@krew/ui-native/components/alert"
import { Icon } from "@krew/ui-native/components/icon"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"
import { View } from "react-native"

import { useUnarchiveDesignationMutation } from "../api/designation-queries"

export interface RestoreDesignationAlertProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  designation: DesignationSummaryResponse | null
  onSuccess?: () => void
  onConfirm?: (id: string) => Promise<void> | void
  isSubmitting?: boolean
}

export function RestoreDesignationAlert({
  open,
  onOpenChange,
  designation,
  onSuccess,
  onConfirm,
  isSubmitting,
}: RestoreDesignationAlertProps) {
  const { t } = useT()
  const unarchiveMutation = useUnarchiveDesignationMutation()
  const [internalBusy, setInternalBusy] = React.useState(false)

  const isBusy = isSubmitting ?? (unarchiveMutation.isPending || internalBusy)

  if (!designation) return null

  const handleConfirmRestore = async () => {
    setInternalBusy(true)
    try {
      if (onConfirm) {
        await onConfirm(designation.id)
      } else {
        await unarchiveMutation.mutateAsync(designation.id)
        toast.success(t("designation.toast.unarchived"), { position: "top" })
      }
      onOpenChange(false)
      onSuccess?.()
    } catch (err: unknown) {
      if (isAbortError(err)) return
      const message =
        (err as { message?: string })?.message ||
        t("designation.toast.unarchiveFailed")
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
      title={t("designation.actions.unarchive")}
      description={t("designation.actions.restoreConfirm", {
        name: designation.name,
      })}
      dismissible={!isBusy}
      actions={[
        {
          children: t("common.actions.cancel"),
          variant: "secondary",
          onPress: () => onOpenChange(false),
          testID: "restore-designation-cancel-btn",
          buttonProps: { disabled: isBusy },
        },
        {
          children: t("common.actions.restore"),
          variant: "primary",
          onPress: handleConfirmRestore,
          testID: "restore-designation-confirm-btn",
          buttonProps: { loading: isBusy },
        },
      ]}
      testID="restore-designation-alert"
    />
  )
}
