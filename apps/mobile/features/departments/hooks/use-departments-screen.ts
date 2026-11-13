import { useT } from "@krew/locals/client"
import * as React from "react"

import { useDepartmentsQuery } from "../api/department-queries"
import type { AppliedFilterItem } from "../components/applied-filter-chips"
import type { DepartmentStatusTab, DepartmentSummaryResponse } from "../types"

export interface UseDepartmentsScreenOptions {
  onCreatePress?: () => void
  onDepartmentPress?: (department: DepartmentSummaryResponse) => void
  onEditPress?: (department: DepartmentSummaryResponse) => void
  onArchivePress?: (department: DepartmentSummaryResponse) => void
  onDeletePress?: (department: DepartmentSummaryResponse) => void
  onRestorePress?: (department: DepartmentSummaryResponse) => void
}

export function useDepartmentsScreen(
  options: UseDepartmentsScreenOptions = {}
) {
  const {
    onCreatePress,
    onEditPress,
    onArchivePress,
    onDeletePress,
    onRestorePress,
  } = options

  const { t } = useT()

  const [createOpen, setCreateOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)
  const [archiveOpen, setArchiveOpen] = React.useState(false)
  const [deleteAlertOpen, setDeleteAlertOpen] = React.useState(false)
  const [restoreAlertOpen, setRestoreAlertOpen] = React.useState(false)
  const [filterOpen, setFilterOpen] = React.useState(false)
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

  const handleDeletePress = React.useCallback(
    (department: DepartmentSummaryResponse) => {
      setSelectedDepartment(department)
      if (onDeletePress) {
        onDeletePress(department)
      } else {
        setDeleteAlertOpen(true)
      }
    },
    [onDeletePress]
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

  const handleApplyFilters = React.useCallback(
    (filters: { status?: DepartmentStatusTab }) => {
      if (filters.status) {
        setStatusTab(filters.status)
      }
    },
    []
  )

  const handleClearFilters = React.useCallback(() => {
    setStatusTab("active")
  }, [])

  const appliedFilters: AppliedFilterItem[] = React.useMemo(() => {
    const list: AppliedFilterItem[] = []

    if (statusTab === "archived") {
      list.push({
        key: "status",
        category: t("department.table.status"),
        values: [t("department.status.archived")],
        onRemove: () => setStatusTab("active"),
      })
    }

    return list
  }, [statusTab, t])

  const hasActiveFilters = appliedFilters.length > 0

  return {
    createOpen,
    setCreateOpen,
    editOpen,
    setEditOpen,
    archiveOpen,
    setArchiveOpen,
    deleteAlertOpen,
    setDeleteAlertOpen,
    restoreAlertOpen,
    setRestoreAlertOpen,
    filterOpen,
    setFilterOpen,
    selectedDepartment,
    setSelectedDepartment,
    statusTab,
    setStatusTab,
    toggleStatusTab,
    search,
    setSearch,
    searchOpen,
    setSearchOpen,
    hasActiveFilters,
    appliedFilters,
    handleApplyFilters,
    handleClearFilters,
    handleCloseSearch,
    handleCreatePress,
    handleEditPress,
    handleArchivePress,
    handleDeletePress,
    handleRestorePress,
    departments,
    isLoading,
    isFetching,
    error,
    refetch,
  }
}
