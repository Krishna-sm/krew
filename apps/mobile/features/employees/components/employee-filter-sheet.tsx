import { FilterChip, useDepartmentsQuery } from "@/features/departments"
import { useDesignationsQuery } from "@/features/designations"
import { DEFAULT_PAGE_SIZE } from "@krew/infra/pagination"
import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import * as React from "react"
import { ScrollView, View } from "react-native"

export interface EmployeeFilterSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  departmentId?: string
  designationId?: string
  onApply: (filters: { departmentId?: string; designationId?: string }) => void
}

export function EmployeeFilterSheet({
  open,
  onOpenChange,
  departmentId,
  designationId,
  onApply,
}: EmployeeFilterSheetProps) {
  const { t } = useT()

  const [selectedDept, setSelectedDept] = React.useState<string | undefined>(
    departmentId
  )
  const [selectedDesig, setSelectedDesig] = React.useState<string | undefined>(
    designationId
  )
  const [visibleDeptCount, setVisibleDeptCount] =
    React.useState(DEFAULT_PAGE_SIZE)
  const [visibleDesigCount, setVisibleDesigCount] =
    React.useState(DEFAULT_PAGE_SIZE)

  const [prevOpen, setPrevOpen] = React.useState(open)
  if (open && !prevOpen) {
    setPrevOpen(true)
    setSelectedDept(departmentId)
    setSelectedDesig(designationId)
  } else if (!open && prevOpen) {
    setPrevOpen(false)
  }

  const departmentsQuery = useDepartmentsQuery({ includeArchived: false })
  const designationsQuery = useDesignationsQuery({ includeArchived: false })

  const departments = React.useMemo(() => {
    return (departmentsQuery.data ?? []).filter((d) => !d.archivedAt)
  }, [departmentsQuery.data])

  const designations = React.useMemo(() => {
    return (designationsQuery.data ?? []).filter((d) => !d.archivedAt)
  }, [designationsQuery.data])

  // Ensure selected items remain visible if beyond initial page size
  const effectiveDeptCount = React.useMemo(() => {
    if (!selectedDept) return visibleDeptCount
    const idx = departments.findIndex((d) => d.id === selectedDept)
    if (idx < 0) return visibleDeptCount
    return Math.max(
      visibleDeptCount,
      Math.ceil((idx + 1) / DEFAULT_PAGE_SIZE) * DEFAULT_PAGE_SIZE
    )
  }, [selectedDept, departments, visibleDeptCount])

  const effectiveDesigCount = React.useMemo(() => {
    if (!selectedDesig) return visibleDesigCount
    const idx = designations.findIndex((d) => d.id === selectedDesig)
    if (idx < 0) return visibleDesigCount
    return Math.max(
      visibleDesigCount,
      Math.ceil((idx + 1) / DEFAULT_PAGE_SIZE) * DEFAULT_PAGE_SIZE
    )
  }, [selectedDesig, designations, visibleDesigCount])

  const visibleDepartments = React.useMemo(
    () => departments.slice(0, effectiveDeptCount),
    [departments, effectiveDeptCount]
  )
  const hasMoreDepts = departments.length > effectiveDeptCount
  const remainingDepts = departments.length - effectiveDeptCount

  const visibleDesignations = React.useMemo(
    () => designations.slice(0, effectiveDesigCount),
    [designations, effectiveDesigCount]
  )
  const hasMoreDesigs = designations.length > effectiveDesigCount
  const remainingDesigs = designations.length - effectiveDesigCount

  const handleApply = () => {
    onApply({
      departmentId: selectedDept,
      designationId: selectedDesig,
    })
    onOpenChange(false)
  }

  const handleReset = () => {
    setSelectedDept(undefined)
    setSelectedDesig(undefined)
    setVisibleDeptCount(DEFAULT_PAGE_SIZE)
    setVisibleDesigCount(DEFAULT_PAGE_SIZE)
  }

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} snapPoints={["75%"]}>
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />

      <BottomSheet.Header>
        <View className="flex-1 pr-2">
          <BottomSheet.Title>{t("employee.filters.title")}</BottomSheet.Title>
        </View>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ gap: 20, paddingBottom: 16 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Department filter section */}
          <View className="gap-2.5">
            <Typography
              variant="subhead-16"
              color="text"
              className="font-medium"
            >
              {t("employee.filters.department")}
            </Typography>
            <View className="flex-row flex-wrap gap-2">
              <FilterChip
                label={t("employee.filters.allDepartments")}
                selected={!selectedDept}
                onPress={() => setSelectedDept(undefined)}
                testID="filter-dept-all"
              />

              {visibleDepartments.map((dept) => {
                const isSelected = dept.id === selectedDept
                return (
                  <FilterChip
                    key={dept.id}
                    label={dept.name}
                    selected={isSelected}
                    onPress={() =>
                      setSelectedDept(isSelected ? undefined : dept.id)
                    }
                    testID={`filter-dept-${dept.id}`}
                  />
                )
              })}

              {hasMoreDepts ? (
                <Button
                  variant="ghost"
                  size="sm"
                  accessibilityRole="togglebutton"
                  aria-pressed={false}
                  onPress={() =>
                    setVisibleDeptCount(
                      (prev) =>
                        Math.max(prev, effectiveDeptCount) + DEFAULT_PAGE_SIZE
                    )
                  }
                  className="h-8 flex-row items-center gap-1 rounded-chip border border-dashed border-border px-3 py-0 min-h-[32px]"
                  testID="filter-dept-more"
                >
                  <Icon name="Plus" size={14} color="brand" />
                  <Typography variant="caption-12-medium" color="brand">
                    {t("employee.filters.showMore", {
                      count: Math.min(DEFAULT_PAGE_SIZE, remainingDepts),
                    })}
                  </Typography>
                </Button>
              ) : null}
            </View>
          </View>

          {/* Designation filter section */}
          <View className="gap-2.5">
            <Typography
              variant="subhead-16"
              color="text"
              className="font-medium"
            >
              {t("employee.filters.designation")}
            </Typography>
            <View className="flex-row flex-wrap gap-2">
              <FilterChip
                label={t("employee.filters.allDesignations")}
                selected={!selectedDesig}
                onPress={() => setSelectedDesig(undefined)}
                testID="filter-desig-all"
              />

              {visibleDesignations.map((desig) => {
                const isSelected = desig.id === selectedDesig
                return (
                  <FilterChip
                    key={desig.id}
                    label={desig.name}
                    selected={isSelected}
                    onPress={() =>
                      setSelectedDesig(isSelected ? undefined : desig.id)
                    }
                    testID={`filter-desig-${desig.id}`}
                  />
                )
              })}

              {hasMoreDesigs ? (
                <Button
                  variant="ghost"
                  size="sm"
                  accessibilityRole="togglebutton"
                  aria-pressed={false}
                  onPress={() =>
                    setVisibleDesigCount(
                      (prev) =>
                        Math.max(prev, effectiveDesigCount) + DEFAULT_PAGE_SIZE
                    )
                  }
                  className="h-8 flex-row items-center gap-1 rounded-chip border border-dashed border-border px-3 py-0 min-h-[32px]"
                  testID="filter-desig-more"
                >
                  <Icon name="Plus" size={14} color="brand" />
                  <Typography variant="caption-12-medium" color="brand">
                    {t("employee.filters.showMore", {
                      count: Math.min(DEFAULT_PAGE_SIZE, remainingDesigs),
                    })}
                  </Typography>
                </Button>
              ) : null}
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
