import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { Chip } from "@krew/ui-native/components/chip"
import { Typography } from "@krew/ui-native/components/typography"
import * as React from "react"
import { ScrollView, View } from "react-native"

import type { DepartmentFilterSheetProps, DepartmentStatusTab } from "../types"

export function DepartmentFilterSheet({
  open,
  onOpenChange,
  status = "active",
  onApply,
}: DepartmentFilterSheetProps) {
  const { t } = useT()

  const [selectedStatus, setSelectedStatus] =
    React.useState<DepartmentStatusTab>(status)

  const [prevOpen, setPrevOpen] = React.useState(open)
  if (open && !prevOpen) {
    setPrevOpen(true)
    setSelectedStatus(status)
  } else if (!open && prevOpen) {
    setPrevOpen(false)
  }

  const handleApply = () => {
    onApply({
      status: selectedStatus,
    })
    onOpenChange(false)
  }

  const handleReset = () => {
    setSelectedStatus("active")
  }

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} snapPoints={["50%"]}>
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />

      <BottomSheet.Header>
        <View className="flex-1 pr-2">
          <BottomSheet.Title>{t("department.filters.title")}</BottomSheet.Title>
        </View>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ gap: 20, paddingBottom: 16 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="gap-2.5">
            <Typography
              variant="subhead-16"
              color="text"
              className="font-medium"
            >
              {t("department.filters.status")}
            </Typography>
            <View className="flex-row flex-wrap gap-2">
              <Chip
                label={t("department.status.active")}
                selected={selectedStatus === "active"}
                onPress={() => setSelectedStatus("active")}
                testID="filter-status-active"
              />
              <Chip
                label={t("department.status.archived")}
                selected={selectedStatus === "archived"}
                onPress={() => setSelectedStatus("archived")}
                testID="filter-status-archived"
              />
            </View>
          </View>
        </ScrollView>
      </BottomSheet.Body>

      <BottomSheet.Footer className="border-t-0 border-transparent">
        <Button
          variant="secondary"
          className="flex-1"
          onPress={handleReset}
          testID="filter-reset-btn"
        >
          <Button.Label>{t("common.actions.discard")}</Button.Label>
        </Button>
        <Button
          variant="primary"
          className="flex-1"
          onPress={handleApply}
          testID="filter-apply-btn"
        >
          <Button.Label>{t("common.actions.apply")}</Button.Label>
        </Button>
      </BottomSheet.Footer>
    </BottomSheet>
  )
}
