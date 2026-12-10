import type { HolidayResponse } from "@krew/contracts-holiday"
import { isAbortError, toApiError } from "@krew/infra/api-error"
import { formatDisplayDate } from "@krew/infra/date"
import { useT } from "@krew/locals/client"
import { Alert } from "@krew/ui-native/components/alert"
import { Icon } from "@krew/ui-native/components/icon"
import { toast } from "@krew/ui-native/components/toast"
import { View } from "react-native"

import { useDeleteHolidayMutation } from "../api"

export interface DeleteHolidayAlertProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  holiday: HolidayResponse | null
}

export function DeleteHolidayAlert({
  open,
  onOpenChange,
  holiday,
}: DeleteHolidayAlertProps) {
  const { t } = useT()
  const deleteMutation = useDeleteHolidayMutation()

  if (!holiday) return null

  const handleConfirmDelete = async () => {
    try {
      await deleteMutation.mutateAsync(holiday.id)
      toast.success(t("holiday.modal.deleted"), { position: "top" })
      onOpenChange(false)
    } catch (error) {
      if (isAbortError(error)) return
      toast.error(toApiError(error).message, { position: "top" })
    }
  }

  return (
    <Alert
      open={open}
      onOpenChange={onOpenChange}
      brand={
        <View className="size-12 items-center justify-center rounded-full bg-status-rejected-bg">
          <Icon name="WarningCircle" size={24} color="status-rejected" />
        </View>
      }
      title={t("holiday.modal.deleteTitle")}
      description={t("holiday.modal.deleteDescription", {
        name: holiday.name,
        date: formatDisplayDate(holiday.date),
      })}
      dismissible={!deleteMutation.isPending}
      actions={[
        {
          children: t("common.actions.cancel"),
          variant: "secondary",
          onPress: () => onOpenChange(false),
          testID: "delete-holiday-cancel-btn",
          buttonProps: { disabled: deleteMutation.isPending },
        },
        {
          children: t("common.actions.delete"),
          variant: "destructive",
          onPress: handleConfirmDelete,
          testID: "delete-holiday-confirm-btn",
          buttonProps: {
            loading: deleteMutation.isPending,
            disabled: deleteMutation.isPending,
          },
        },
      ]}
      testID="delete-holiday-alert"
    />
  )
}
