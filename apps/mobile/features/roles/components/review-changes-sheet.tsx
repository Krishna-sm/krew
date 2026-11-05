import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui-native/components/badge"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Typography } from "@krew/ui-native/components/typography"
import { ScrollView, View } from "react-native"
import type { ReviewChangesSheetProps } from "../types"

export function ReviewChangesSheet({
  open,
  onOpenChange,
  changedCells,
  onConfirmApply,
  isApplying = false,
}: ReviewChangesSheetProps) {
  const { t } = useT()

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      snapPoints={["65%"]}
      dismissible={!isApplying}
    >
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />

      <BottomSheet.Header>
        <View className="flex-1 pr-2">
          <BottomSheet.Title>{t("role.reviewModal.title")}</BottomSheet.Title>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            {t("role.reviewModal.description")}
          </Typography>
        </View>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 16, gap: 10 }}
          showsVerticalScrollIndicator={false}
          testID="review-changes-list"
        >
          {changedCells.map((change) => {
            const isGranted = change.toScopes.includes("all")
            const resourceLabel = t(`role.resources.${change.resource}`)
            const actionLabel = t(`role.table.actions.${change.action}`)

            return (
              <Card
                key={`${change.roleId}-${change.resource}-${change.action}`}
                padding="sm"
                className="border border-border bg-surface"
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-1 pr-2">
                    <Typography variant="body-14-medium" color="text">
                      {resourceLabel}
                    </Typography>
                    <Typography
                      variant="caption-12"
                      color="text-muted"
                      className="mt-0.5"
                    >
                      {actionLabel}
                    </Typography>
                  </View>

                  <Badge variant={isGranted ? "success" : "danger"}>
                    {isGranted
                      ? t("role.reviewModal.granted")
                      : t("role.reviewModal.denied")}
                  </Badge>
                </View>
              </Card>
            )
          })}
        </ScrollView>
      </BottomSheet.Body>

      <BottomSheet.Footer>
        <View className="w-full flex-row gap-3">
          <Button
            variant="ghost"
            size="md"
            className="flex-1"
            onPress={() => onOpenChange(false)}
            disabled={isApplying}
            testID="review-changes-cancel-btn"
          >
            {t("role.reviewModal.cancel")}
          </Button>

          <Button
            variant="primary"
            size="md"
            className="flex-1"
            onPress={onConfirmApply}
            loading={isApplying}
            disabled={isApplying || changedCells.length === 0}
            testID="review-changes-confirm-btn"
          >
            {t("role.reviewModal.confirmApply")}
          </Button>
        </View>
      </BottomSheet.Footer>
    </BottomSheet>
  )
}
