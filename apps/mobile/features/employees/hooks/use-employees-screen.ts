import * as React from "react"
import { useEmployeesQuery } from "../api/employee-queries"
import type { EmployeeStatusTab, EmployeeSummaryResponse } from "../types"

export interface UseEmployeesScreenOptions {
  onCreatePress?: () => void
  onEmployeePress?: (employee: EmployeeSummaryResponse) => void
  onEditPress?: (employee: EmployeeSummaryResponse) => void
  onArchivePress?: (employee: EmployeeSummaryResponse) => void
  onRestorePress?: (employee: EmployeeSummaryResponse) => void
}

export function useEmployeesScreen(options: UseEmployeesScreenOptions = {}) {
  const {
    onCreatePress,
    onEmployeePress,
    onEditPress,
    onArchivePress,
    onRestorePress,
  } = options

  const [createOpen, setCreateOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)
  const [archiveOpen, setArchiveOpen] = React.useState(false)
  const [restoreAlertOpen, setRestoreAlertOpen] = React.useState(false)
  const [selectedEmployee, setSelectedEmployee] =
    React.useState<EmployeeSummaryResponse | null>(null)

  const [statusTab, setStatusTab] = React.useState<EmployeeStatusTab>("active")
  const [search, setSearch] = React.useState("")
  const [searchOpen, setSearchOpen] = React.useState(false)

  const { data, isLoading, isFetching, error, refetch } = useEmployeesQuery({
    status: statusTab,
    search: search.trim() || undefined,
  })

  const employees = data?.items ?? []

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

  const handleEmployeePress = React.useCallback(
    (employee: EmployeeSummaryResponse) => {
      onEmployeePress?.(employee)
    },
    [onEmployeePress]
  )

  const toggleStatusTab = React.useCallback(() => {
    setStatusTab((prev) => (prev === "archived" ? "active" : "archived"))
  }, [])

  const handleEditPress = React.useCallback(
    (employee: EmployeeSummaryResponse) => {
      setSelectedEmployee(employee)
      if (onEditPress) {
        onEditPress(employee)
      } else {
        setEditOpen(true)
      }
    },
    [onEditPress]
  )

  const handleArchivePress = React.useCallback(
    (employee: EmployeeSummaryResponse) => {
      setSelectedEmployee(employee)
      if (onArchivePress) {
        onArchivePress(employee)
      } else {
        setArchiveOpen(true)
      }
    },
    [onArchivePress]
  )

  const handleRestorePress = React.useCallback(
    (employee: EmployeeSummaryResponse) => {
      setSelectedEmployee(employee)
      if (onRestorePress) {
        onRestorePress(employee)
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
    archiveOpen,
    setArchiveOpen,
    restoreAlertOpen,
    setRestoreAlertOpen,
    selectedEmployee,
    setSelectedEmployee,
    statusTab,
    toggleStatusTab,
    search,
    setSearch,
    searchOpen,
    setSearchOpen,
    handleCloseSearch,
    handleCreatePress,
    handleEmployeePress,
    handleEditPress,
    handleArchivePress,
    handleRestorePress,
    employees,
    totalCount: data?.totalCount ?? 0,
    isLoading,
    isFetching,
    error,
    refetch,
  }
}
