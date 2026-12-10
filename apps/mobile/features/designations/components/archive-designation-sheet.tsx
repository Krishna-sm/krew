import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import { isAbortError } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { Field } from "@krew/ui-native/components/field"
import { Icon } from "@krew/ui-native/components/icon"
import { Input } from "@krew/ui-native/components/input"
import { Notice } from "@krew/ui-native/components/notice"
import { toast } from "@krew/ui-native/components/toast"
import { Typography } from "@krew/ui-native/components/typography"
import * as React from "react"
import { Keyboard, ScrollView, View } from "react-native"

import { useArchiveDesignationMutation } from "../api/designation-queries"

export interface ArchiveDesignationSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  designation: DesignationSummaryResponse | null
  allDesignations?: DesignationSummaryResponse[]
  onSuccess?: () => void
  onConfirm?: (
    id: string,
    remark: string,
    reassignTo?: string
  ) => Promise<void> | void
  isSubmitting?: boolean
}

export function ArchiveDesignationSheet({
  open,
  onOpenChange,
  designation,
  allDesignations = [],
  onSuccess,
  onConfirm,
  isSubmitting,
}: ArchiveDesignationSheetProps) {
  const { t } = useT()
  const archiveMutation = useArchiveDesignationMutation()
  const [remark, setRemark] = React.useState("")
  const [selectedTargetId, setSelectedTargetId] = React.useState<string | null>(
    null
  )
  const [error, setError] = React.useState<string | null>(null)
  const [internalBusy, setInternalBusy] = React.useState(false)

  const isBusy = isSubmitting ?? (archiveMutation.isPending || internalBusy)

  const hasMembers = (designation?.headcount ?? 0) > 0
  const eligibleTargets = React.useMemo(
    () =>
      allDesignations.filter((d) => d.id !== designation?.id && !d.archivedAt),
    [allDesignations, designation?.id]
  )

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      Keyboard.dismiss()
      setRemark("")
      setSelectedTargetId(null)
      setError(null)
    }
    onOpenChange(nextOpen)
  }

  const handleArchiveSubmit = async () => {
    if (!designation) return

    if (hasMembers && !selectedTargetId) {
      setError(t("designation.errors.cannotArchiveWithActiveMembers"))
      return
    }

    Keyboard.dismiss()
    setInternalBusy(true)
    setError(null)

    const trimmedRemark = remark.trim()
    try {
      if (onConfirm) {
        await onConfirm(
          designation.id,
          trimmedRemark,
          selectedTargetId || undefined
        )
      } else {
        await archiveMutation.mutateAsync({
          id: designation.id,
          input: {
            remark: trimmedRemark || undefined,
            reassignTo: selectedTargetId || undefined,
          },
        })
        toast.success(t("designation.toast.archived"), { position: "top" })
      }
      handleClose(false)
      onSuccess?.()
    } catch (err: unknown) {
      if (isAbortError(err)) return
      const message =
        (err as { message?: string })?.message ||
        t("designation.toast.archiveFailed")
      setError(message)
      toast.error(message, { position: "top" })
    } finally {
      setInternalBusy(false)
    }
  }

  if (!designation) return null

  const isSubmitDisabled = isBusy || (hasMembers && !selectedTargetId)

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      snapPoints={hasMembers ? ["80%"] : ["52%"]}
      dismissible={!isBusy}
    >
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />

      <BottomSheet.Header>
        <View className="flex-1 pr-2">
          <BottomSheet.Title>
            {t("designation.archive.title")}
          </BottomSheet.Title>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            {designation.name}
          </Typography>
        </View>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-4 pb-4"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {error ? (
            <View
              className="flex-row items-center gap-2 rounded-button bg-status-rejected-bg px-3.5 py-2.5"
              testID="archive-designation-error"
            >
              <Icon name="WarningCircle" size={16} color="status-rejected" />
              <Typography
                variant="caption-12"
                color="status-rejected"
                className="flex-1"
              >
                {error}
              </Typography>
            </View>
          ) : null}

          {hasMembers ? (
            <Notice
              variant="warning"
              title={t("designation.archive.warningTitle")}
              description={t("designation.archive.warningMessage", {
                count: designation.headcount,
              })}
              testID="archive-designation-members-notice"
            />
          ) : null}

          {hasMembers ? (
            <Field invalid={Boolean(error && !selectedTargetId)}>
              <Field.Label required>
                {t("designation.archive.reassignLabel")}
              </Field.Label>
              <View
                className="mt-1 gap-2"
                testID="archive-target-selection-list"
              >
                {eligibleTargets.map((target) => {
                  const isSelected = selectedTargetId === target.id
                  return (
                    <Button
                      key={target.id}
                      variant="secondary"
                      size="sm"
                      onPress={() => {
                        setSelectedTargetId(target.id)
                        setError(null)
                      }}
                      className={`w-full flex-row items-center justify-between rounded-button border px-3.5 py-2.5 ${
                        isSelected
                          ? "border-brand-strong bg-brand-soft"
                          : "border-border bg-surface"
                      }`}
                      testID={`target-designation-${target.id}`}
                    >
                      <Typography
                        variant="body-14"
                        color={isSelected ? "brand-strong" : "text"}
                        className="font-medium"
                      >
                        {target.name}
                      </Typography>
                      {isSelected ? (
                        <Icon name="Check" size={16} color="brand-strong" />
                      ) : null}
                    </Button>
                  )
                })}
              </View>
            </Field>
          ) : null}

          <Field required={false}>
            <Field.Label optional={false}>
              {t("designation.archive.remarkLabel")}
            </Field.Label>
            <Input
              value={remark}
              onChangeText={setRemark}
              placeholder={t("designation.archive.remarkPlaceholder")}
              multiline
              numberOfLines={3}
              maxLength={500}
              showCount
              wrapperClassName="h-24"
              testID="archive-designation-remark-input"
            />
          </Field>
        </ScrollView>
      </BottomSheet.Body>

      <BottomSheet.Footer className="border-t-0 border-transparent">
        <Button
          variant="secondary"
          className="flex-1"
          disabled={isBusy}
          onPress={() => handleClose(false)}
          testID="archive-designation-cancel-btn"
        >
          <Button.Label>{t("common.actions.cancel")}</Button.Label>
        </Button>
        <Button
          variant="destructive"
          className="flex-1"
          loading={isBusy}
          disabled={isSubmitDisabled}
          onPress={handleArchiveSubmit}
          testID="archive-designation-confirm-btn"
        >
          <Button.Label>{t("common.actions.archive")}</Button.Label>
        </Button>
      </BottomSheet.Footer>
    </BottomSheet>
  )
}
