import * as React from "react"
import { useDepartmentsQuery } from "../api/department-queries"
import type { DepartmentStatusTab, DepartmentSummaryResponse } from "../types"

export interface UseDepartmentsScreenOptions {
  onCreatePress?: () => void
  onDepartmentPress?: (department: DepartmentSummaryResponse) => void
}

export function useDepartmentsScreen(
  options: UseDepartmentsScreenOptions = {}
) {
  const { onCreatePress } = options
  const [createOpen, setCreateOpen] = React.useState(false)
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

  return {
    createOpen,
    setCreateOpen,
    statusTab,
    setStatusTab,
    toggleStatusTab,
    search,
    setSearch,
    searchOpen,
    setSearchOpen,
    handleCloseSearch,
    handleCreatePress,
    departments,
    isLoading,
    isFetching,
    error,
    refetch,
  }
}
