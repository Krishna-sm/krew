import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { Field } from "@krew/ui-native/components/field"
import { Icon } from "@krew/ui-native/components/icon"
import { Search } from "@krew/ui-native/components/search"
import { Typography } from "@krew/ui-native/components/typography"
import * as React from "react"
import { View } from "react-native"

import { useEmployeesQuery } from "../api/employee-queries"
import type { EmployeeSummaryResponse } from "../types"

export function useReportingManagerCandidates(excludeEmployeeId?: string) {
  const employeesQuery = useEmployeesQuery({
    status: "active",
    sortBy: "name",
    sortOrder: "asc",
    pageSize: 100,
  })

  const candidates = React.useMemo<EmployeeSummaryResponse[]>(() => {
    const items = employeesQuery.data?.items ?? []
    return excludeEmployeeId
      ? items.filter((emp) => emp.id !== excludeEmployeeId)
      : items
  }, [employeesQuery.data, excludeEmployeeId])

  const defaultManagerId = React.useMemo(() => {
    const root = candidates.find((emp) => emp.isRootAccount)
    return root?.id ?? candidates[0]?.id ?? ""
  }, [candidates])

  return {
    candidates,
    defaultManagerId,
    isLoading: employeesQuery.isLoading,
  }
}

export interface ManagerPickerFieldProps {
  selectedManager: EmployeeSummaryResponse | undefined
  errorMessage?: string
  onOpenPicker: () => void
  testID: string
}

export function ManagerPickerField({
  selectedManager,
  errorMessage,
  onOpenPicker,
  testID,
}: ManagerPickerFieldProps) {
  const { t } = useT()

  return (
    <Field invalid={Boolean(errorMessage)}>
      <Field.Label required>{t("employee.create.managerLabel")}</Field.Label>
      <Button
        variant="secondary"
        aria-selected={Boolean(selectedManager)}
        accessibilityLabel={
          selectedManager?.name ?? t("employee.create.managerPlaceholder")
        }
        onPress={onOpenPicker}
        className="h-[48px] min-h-[48px] w-full flex-row items-center justify-between rounded-button px-4"
        testID={testID}
      >
        <Typography
          variant="body-14"
          color={selectedManager ? "text" : "text-muted"}
          numberOfLines={1}
        >
          {selectedManager?.name ?? t("employee.create.managerPlaceholder")}
        </Typography>
        <Icon name="CaretDown" size={16} color="text-muted" />
      </Button>
      {errorMessage ? <Field.Error>{errorMessage}</Field.Error> : null}
    </Field>
  )
}

export interface ManagerPickerSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  candidates: readonly EmployeeSummaryResponse[]
  selectedManagerId?: string
  onSelect: (managerId: string) => void
  testIDPrefix: string
}

export function ManagerPickerSheet({
  open,
  onOpenChange,
  candidates,
  selectedManagerId,
  onSelect,
  testIDPrefix,
}: ManagerPickerSheetProps) {
  const { t } = useT()
  const [searchQuery, setSearchQuery] = React.useState("")

  const filteredCandidates = React.useMemo(() => {
    const term = searchQuery.trim().toLowerCase()
    if (!term) return candidates
    return candidates.filter(
      (emp) =>
        emp.name.toLowerCase().includes(term) ||
        (emp.designation?.toLowerCase().includes(term) ?? false) ||
        (emp.department?.toLowerCase().includes(term) ?? false)
    )
  }, [candidates, searchQuery])

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setSearchQuery("")
      }
      onOpenChange(nextOpen)
    },
    [onOpenChange]
  )

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleOpenChange}
      snapPoints={["60%", "85%"]}
    >
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />
      <BottomSheet.Header>
        <BottomSheet.Title>
          {t("employee.create.managerLabel")}
        </BottomSheet.Title>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>
      <BottomSheet.Body>
        <View className="gap-3 py-1">
          <Search
            value={searchQuery}
            onChangeText={setSearchQuery}
            onClear={() => setSearchQuery("")}
            placeholder={t("employee.create.managerSearchPlaceholder")}
            accessibilityLabel={t("employee.create.managerSearchPlaceholder")}
            clearLabel={t("common.search.clear")}
            resultsLabel={t("common.search.resultsFor", {
              query: searchQuery.trim(),
            })}
            testID={`${testIDPrefix}-manager-search`}
          />

          <View
            className="gap-1"
            testID={`${testIDPrefix}-manager-picker-list`}
          >
            {filteredCandidates.map((emp) => {
              const isSelected = emp.id === selectedManagerId
              return (
                <Button
                  key={emp.id}
                  variant="ghost"
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={emp.name}
                  onPress={() => {
                    onSelect(emp.id)
                    handleOpenChange(false)
                  }}
                  className="min-h-[48px] w-full flex-row items-center justify-between rounded-button px-3 py-2"
                  testID={`${testIDPrefix}-manager-option-${emp.id}`}
                >
                  <View className="flex-1 items-start pr-2">
                    <Typography
                      variant={isSelected ? "body-14-medium" : "body-14"}
                      color={isSelected ? "brand" : "text"}
                      numberOfLines={1}
                    >
                      {emp.name}
                    </Typography>
                    {emp.designation ? (
                      <Typography
                        variant="caption-12"
                        color="text-muted"
                        numberOfLines={1}
                      >
                        {emp.designation}
                      </Typography>
                    ) : null}
                  </View>
                  {isSelected ? (
                    <Icon name="Check" size={18} color="brand" />
                  ) : null}
                </Button>
              )
            })}
          </View>
        </View>
      </BottomSheet.Body>
    </BottomSheet>
  )
}
