import * as React from "react"
import { useDepartmentsQuery } from "../api/department-queries"
import type { DepartmentStatusTab, DepartmentSummaryResponse } from "../types"

export interface UseDepartmentsScreenOptions {
  onCreatePress?: () => void
  onDepartmentPress?: (department: DepartmentSummaryResponse) => void
  onDepartmentActionsPress?: (department: DepartmentSummaryResponse) => void
  onEditPress?: (department: DepartmentSummaryResponse) => void
  onArchivePress?: (department: DepartmentSummaryResponse) => void
  onRestorePress?: (department: DepartmentSummaryResponse) => void
}

export function useDepartmentsScreen(
  options: UseDepartmentsScreenOptions = {}
) {
  const {
    onCreatePress,
    onDepartmentActionsPress,
    onEditPress,
    onArchivePress,
    onRestorePress,
  } = options

  const [createOpen, setCreateOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)
  const [actionSheetOpen, setActionSheetOpen] = React.useState(false)
  const [archiveOpen, setArchiveOpen] = React.useState(false)
  const [restoreAlertOpen, setRestoreAlertOpen] = React.useState(false)
  const [selectedDepartment, setSelectedDepartment] =
    React.useState<DepartmentSummaryResponse | null>(null)

  const [statusTab, setStatusTab] =
    React.useState<DepartmentStatusTab>("active")
  const [search, setSearch] = React.useState("")
  const [searchOpen, setSearchOpen] = React.useState(false)

  const {
    data: departments = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useDepartmentsQuery({
    status: statusTab,
    search: search.trim() || undefined,
    includeArchived: true,
  })

  const handleCloseSearch = React.useCallback(() => {
    setSearchOpen(false)
    setSearch("")
  }, [])

  const handleCreatePress = React.useCallback(() => {
    if (onCreatePress) {
      onCreatePress()
    } else {
      setCreateOpen(true)
    }
  }, [onCreatePress])

  const toggleStatusTab = React.useCallback(() => {
    setStatusTab((prev) => (prev === "archived" ? "active" : "archived"))
  }, [])

  const handleDepartmentActionsPress = React.useCallback(
    (department: DepartmentSummaryResponse) => {
      setSelectedDepartment(department)
      if (onDepartmentActionsPress) {
        onDepartmentActionsPress(department)
      } else {
        setActionSheetOpen(true)
      }
    },
    [onDepartmentActionsPress]
  )

  const handleEditPress = React.useCallback(
    (department: DepartmentSummaryResponse) => {
      setSelectedDepartment(department)
      if (onEditPress) {
        onEditPress(department)
      } else {
        setEditOpen(true)
      }
    },
    [onEditPress]
  )

  const handleArchivePress = React.useCallback(
    (department: DepartmentSummaryResponse) => {
      setSelectedDepartment(department)
      if (onArchivePress) {
        onArchivePress(department)
      } else {
        setArchiveOpen(true)
      }
    },
    [onArchivePress]
  )

  const handleRestorePress = React.useCallback(
    (department: DepartmentSummaryResponse) => {
      setSelectedDepartment(department)
      if (onRestorePress) {
        onRestorePress(department)
      } else {
        setRestoreAlertOpen(true)
      }
    },
    [onRestorePress]
  )

  return {
    createOpen,
    setCreateOpen,
    editOpen,
    setEditOpen,
    actionSheetOpen,
    setActionSheetOpen,
    archiveOpen,
    setArchiveOpen,
    restoreAlertOpen,
    setRestoreAlertOpen,
    selectedDepartment,
    setSelectedDepartment,
    statusTab,
    setStatusTab,
    toggleStatusTab,
    search,
    setSearch,
    searchOpen,
    setSearchOpen,
    handleCloseSearch,
    handleCreatePress,
    handleDepartmentActionsPress,
    handleEditPress,
    handleArchivePress,
    handleRestorePress,
    departments,
    isLoading,
    isFetching,
    error,
    refetch,
  }
}
