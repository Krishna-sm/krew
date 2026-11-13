import { useT } from "@krew/locals/client"
import * as React from "react"

import { useDepartmentsQuery } from "@/features/departments"
import { useDesignationsQuery } from "@/features/designations"

import { useInfiniteEmployeesQuery } from "../api/employee-queries"
import type { AppliedFilterItem } from "../components/applied-filter-chips"
import type { EmployeeStatusTab, EmployeeSummaryResponse } from "../types"

export interface UseEmployeesScreenOptions {
  onCreatePress?: () => void
  onEmployeePress?: (employee: EmployeeSummaryResponse) => void
  onEditPress?: (employee: EmployeeSummaryResponse) => void
  onArchivePress?: (employee: EmployeeSummaryResponse) => void
  onDeletePress?: (employee: EmployeeSummaryResponse) => void
  onRestorePress?: (employee: EmployeeSummaryResponse) => void
}

export function useEmployeesScreen(options: UseEmployeesScreenOptions = {}) {
  const {
    onCreatePress,
    onEmployeePress,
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

  const departmentsQuery = useDepartmentsQuery({ includeArchived: true })
  const designationsQuery = useDesignationsQuery({ includeArchived: true })

  const departments = React.useMemo(
    () => departmentsQuery.data ?? [],
    [departmentsQuery.data]
  )
  const designations = React.useMemo(
    () => designationsQuery.data ?? [],
    [designationsQuery.data]
  )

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

  const handleDeletePress = React.useCallback(
    (employee: EmployeeSummaryResponse) => {
      setSelectedEmployee(employee)
      if (onDeletePress) {
        onDeletePress(employee)
      } else {
        setDeleteAlertOpen(true)
      }
    },
    [onDeletePress]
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
    (filters: {
      status?: EmployeeStatusTab
      departmentId?: string
      designationId?: string
    }) => {
      if (filters.status) {
        setStatusTab(filters.status)
      }
      setDepartmentFilter(filters.departmentId)
      setDesignationFilter(filters.designationId)
    },
    []
  )

  const handleClearFilters = React.useCallback(() => {
    setStatusTab("active")
    setDepartmentFilter(undefined)
    setDesignationFilter(undefined)
  }, [])

  const appliedFilters: AppliedFilterItem[] = React.useMemo(() => {
    const list: AppliedFilterItem[] = []

    if (statusTab === "archived") {
      list.push({
        key: "status",
        category: t("employee.table.status"),
        values: [t("employee.status.archived")],
        onRemove: () => setStatusTab("active"),
      })
    }

    if (departmentFilter) {
      const deptName =
        departments.find((d) => d.id === departmentFilter)?.name ??
        departmentFilter
      list.push({
        key: "department",
        category: t("employee.table.department"),
        values: [deptName],
        onRemove: () => setDepartmentFilter(undefined),
      })
    }

    if (designationFilter) {
      const desigName =
        designations.find((d) => d.id === designationFilter)?.name ??
        designationFilter
      list.push({
        key: "designation",
        category: t("employee.table.designation"),
        values: [desigName],
        onRemove: () => setDesignationFilter(undefined),
      })
    }

    return list
  }, [
    statusTab,
    departmentFilter,
    designationFilter,
    departments,
    designations,
    t,
  ])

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
    appliedFilters,
    handleApplyFilters,
    handleClearFilters,
    handleCloseSearch,
    handleCreatePress,
    handleEmployeePress,
    handleEditPress,
    handleArchivePress,
    handleDeletePress,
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
