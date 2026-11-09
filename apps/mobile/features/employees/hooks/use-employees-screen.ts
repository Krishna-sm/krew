import * as React from "react"
import { useInfiniteEmployeesQuery } from "../api/employee-queries"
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
  const [filterOpen, setFilterOpen] = React.useState(false)
  const [selectedEmployee, setSelectedEmployee] =
    React.useState<EmployeeSummaryResponse | null>(null)

  const [statusTab, setStatusTab] = React.useState<EmployeeStatusTab>("active")
  const [search, setSearch] = React.useState("")
  const [searchOpen, setSearchOpen] = React.useState(false)

  const [departmentFilter, setDepartmentFilter] = React.useState<
    string | undefined
  >()
  const [designationFilter, setDesignationFilter] = React.useState<
    string | undefined
  >()

  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
    refetch,
  } = useInfiniteEmployeesQuery({
    status: statusTab,
    search: search.trim() || undefined,
    departmentId: departmentFilter,
    designationId: designationFilter,
  })

  const employees = React.useMemo(() => {
    return data?.pages.flatMap((page) => page.items) ?? []
  }, [data?.pages])

  const totalCount = data?.pages[0]?.totalCount ?? 0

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

  const handleEndReached = React.useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage()
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  const handleApplyFilters = React.useCallback(
    (filters: { departmentId?: string; designationId?: string }) => {
      setDepartmentFilter(filters.departmentId)
      setDesignationFilter(filters.designationId)
    },
    []
  )

  const handleClearFilters = React.useCallback(() => {
    setDepartmentFilter(undefined)
    setDesignationFilter(undefined)
  }, [])

  const hasActiveFilters = Boolean(departmentFilter || designationFilter)

  return {
    createOpen,
    setCreateOpen,
    editOpen,
    setEditOpen,
    archiveOpen,
    setArchiveOpen,
    restoreAlertOpen,
    setRestoreAlertOpen,
    filterOpen,
    setFilterOpen,
    selectedEmployee,
    setSelectedEmployee,
    statusTab,
    toggleStatusTab,
    search,
    setSearch,
    searchOpen,
    setSearchOpen,
    departmentFilter,
    designationFilter,
    hasActiveFilters,
    handleApplyFilters,
    handleClearFilters,
    handleCloseSearch,
    handleCreatePress,
    handleEmployeePress,
    handleEditPress,
    handleArchivePress,
    handleRestorePress,
    handleEndReached,
    employees,
    totalCount,
    isLoading,
    isFetching,
    isFetchingNextPage,
    error,
    refetch,
  }
}
