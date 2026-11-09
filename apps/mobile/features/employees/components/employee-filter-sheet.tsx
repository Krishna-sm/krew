import { useDepartmentsQuery } from "@/features/departments"
import { useDesignationsQuery } from "@/features/designations"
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
  }

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} snapPoints={["75%"]}>
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />

      <BottomSheet.Header>
        <View className="flex-1 pr-2">
          <BottomSheet.Title>
            {t("employee.filters.department")}
          </BottomSheet.Title>
        </View>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ gap: 16, paddingBottom: 16 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="gap-2">
            <Typography
              variant="subhead-16"
              color="text"
              className="font-medium"
            >
              {t("employee.filters.department")}
            </Typography>
            <View className="gap-1">
              <Button
                variant="ghost"
                accessibilityRole="radio"
                aria-selected={!selectedDept}
                onPress={() => setSelectedDept(undefined)}
                className={`h-11 w-full flex-row items-center justify-between px-3 rounded-button ${
                  !selectedDept ? "bg-surface" : ""
                }`}
                testID="filter-dept-all"
              >
                <Typography
                  variant={!selectedDept ? "body-14-medium" : "body-14"}
                  color={!selectedDept ? "brand" : "text"}
                >
                  {t("employee.filters.allDepartments")}
                </Typography>
                {!selectedDept ? (
                  <Icon name="Check" size={16} color="brand" />
                ) : null}
              </Button>

              {departments.map((dept) => {
                const isSelected = dept.id === selectedDept
                return (
                  <Button
                    key={dept.id}
                    variant="ghost"
                    accessibilityRole="radio"
                    aria-selected={isSelected}
                    onPress={() =>
                      setSelectedDept(isSelected ? undefined : dept.id)
                    }
                    className={`h-11 w-full flex-row items-center justify-between px-3 rounded-button ${
                      isSelected ? "bg-surface" : ""
                    }`}
                    testID={`filter-dept-${dept.id}`}
                  >
                    <Typography
                      variant={isSelected ? "body-14-medium" : "body-14"}
                      color={isSelected ? "brand" : "text"}
                    >
                      {dept.name}
                    </Typography>
                    {isSelected ? (
                      <Icon name="Check" size={16} color="brand" />
                    ) : null}
                  </Button>
                )
              })}
            </View>
          </View>

          <View className="gap-2">
            <Typography
              variant="subhead-16"
              color="text"
              className="font-medium"
            >
              {t("employee.filters.designation")}
            </Typography>
            <View className="gap-1">
              <Button
                variant="ghost"
                accessibilityRole="radio"
                aria-selected={!selectedDesig}
                onPress={() => setSelectedDesig(undefined)}
                className={`h-11 w-full flex-row items-center justify-between px-3 rounded-button ${
                  !selectedDesig ? "bg-surface" : ""
                }`}
                testID="filter-desig-all"
              >
                <Typography
                  variant={!selectedDesig ? "body-14-medium" : "body-14"}
                  color={!selectedDesig ? "brand" : "text"}
                >
                  {t("employee.filters.allDesignations")}
                </Typography>
                {!selectedDesig ? (
                  <Icon name="Check" size={16} color="brand" />
                ) : null}
              </Button>

              {designations.map((desig) => {
                const isSelected = desig.id === selectedDesig
                return (
                  <Button
                    key={desig.id}
                    variant="ghost"
                    accessibilityRole="radio"
                    aria-selected={isSelected}
                    onPress={() =>
                      setSelectedDesig(isSelected ? undefined : desig.id)
                    }
                    className={`h-11 w-full flex-row items-center justify-between px-3 rounded-button ${
                      isSelected ? "bg-surface" : ""
                    }`}
                    testID={`filter-desig-${desig.id}`}
                  >
                    <Typography
                      variant={isSelected ? "body-14-medium" : "body-14"}
                      color={isSelected ? "brand" : "text"}
                    >
                      {desig.name}
                    </Typography>
                    {isSelected ? (
                      <Icon name="Check" size={16} color="brand" />
                    ) : null}
                  </Button>
                )
              })}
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
