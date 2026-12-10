import {
  DEFAULT_REPORTING_MANAGER,
  SUPER_ADMIN_MANAGER_VALUE,
  type ReportingManagerOption,
} from "@krew/contracts-employee"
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

export interface UseReportingManagerCandidatesOptions {
  departmentId?: string
  excludeEmployeeId?: string
}

export const VIRTUAL_SUPER_ADMIN_OPTION: ReportingManagerOption = {
  value: SUPER_ADMIN_MANAGER_VALUE,
  managerId: null,
  name: DEFAULT_REPORTING_MANAGER.name,
  designation: DEFAULT_REPORTING_MANAGER.designation,
  department: DEFAULT_REPORTING_MANAGER.department,
  isConstantRoot: true,
}

export function useReportingManagerCandidates(
  options: UseReportingManagerCandidatesOptions = {}
) {
  const { departmentId, excludeEmployeeId } = options
  const hasDepartment = Boolean(departmentId)
  const employeesQuery = useEmployeesQuery(
    {
      status: "active",
      departmentId: departmentId || undefined,
      sortBy: "name",
      sortOrder: "asc",
      pageSize: 100,
    },
    { enabled: hasDepartment }
  )

  const candidates = React.useMemo<ReportingManagerOption[]>(() => {
    if (!hasDepartment) return []
    const items = employeesQuery.data?.items ?? []
    const deptEmployees: ReportingManagerOption[] = items
      .filter(
        (emp) =>
          !emp.isRootAccount &&
          emp.departmentId === departmentId &&
          (!excludeEmployeeId || emp.id !== excludeEmployeeId)
      )
      .map((emp) => ({
        value: emp.id,
        managerId: emp.id,
        name: emp.name,
        designation: emp.designation,
        department: emp.department,
        isConstantRoot: false,
      }))

    return [VIRTUAL_SUPER_ADMIN_OPTION, ...deptEmployees]
  }, [departmentId, employeesQuery.data, excludeEmployeeId, hasDepartment])

  return {
    candidates,
    isLoading: hasDepartment && employeesQuery.isLoading,
  }
}

export interface ManagerPickerFieldProps {
  selectedManager: ReportingManagerOption | undefined
  disabled?: boolean
  departmentSelected?: boolean
  errorMessage?: string
  onOpenPicker: () => void
  testID: string
}

export function ManagerPickerField({
  selectedManager,
  disabled = false,
  departmentSelected = false,
  errorMessage,
  onOpenPicker,
  testID,
}: ManagerPickerFieldProps) {
  const { t } = useT()

  const placeholderLabel = departmentSelected
    ? t("employee.create.managerPlaceholder")
    : t("employee.create.managerSelectDepartmentFirst")

  return (
    <Field invalid={Boolean(errorMessage)}>
      <Field.Label required>{t("employee.create.managerLabel")}</Field.Label>
      <Button
        variant="secondary"
        disabled={disabled}
        aria-selected={Boolean(selectedManager)}
        accessibilityLabel={selectedManager?.name ?? placeholderLabel}
        onPress={onOpenPicker}
        className="h-[48px] min-h-[48px] w-full flex-row items-center justify-between rounded-button px-4"
        testID={testID}
      >
        <Typography
          variant="body-14"
          color={selectedManager ? "text" : "text-muted"}
          numberOfLines={1}
        >
          {selectedManager?.name ?? placeholderLabel}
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
  candidates: readonly ReportingManagerOption[]
  selectedManagerId?: string | null
  onSelect: (managerId: string | null) => void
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

  const selectedValue =
    selectedManagerId === null
      ? SUPER_ADMIN_MANAGER_VALUE
      : (selectedManagerId ?? "")

  const filteredCandidates = React.useMemo(() => {
    const term = searchQuery.trim().toLowerCase()
    if (!term) return candidates
    return candidates.filter(
      (opt) =>
        opt.name.toLowerCase().includes(term) ||
        (opt.designation?.toLowerCase().includes(term) ?? false) ||
        (opt.department?.toLowerCase().includes(term) ?? false)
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
            {filteredCandidates.map((opt) => {
              const isSelected = opt.value === selectedValue
              return (
                <Button
                  key={opt.value}
                  variant="ghost"
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={opt.name}
                  onPress={() => {
                    onSelect(opt.managerId)
                    handleOpenChange(false)
                  }}
                  className="min-h-[48px] w-full flex-row items-center justify-between rounded-button px-3 py-2"
                  testID={`${testIDPrefix}-manager-option-${opt.value}`}
                >
                  <View className="flex-1 items-start pr-2">
                    <Typography
                      variant={isSelected ? "body-14-medium" : "body-14"}
                      color={isSelected ? "brand" : "text"}
                      numberOfLines={1}
                    >
                      {opt.name}
                    </Typography>
                    {opt.designation ? (
                      <Typography
                        variant="caption-12"
                        color="text-muted"
                        numberOfLines={1}
                      >
                        {opt.designation}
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
