import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import * as React from "react"

import { useDesignationsQuery } from "../api/designation-queries"
import type { DesignationStatusTab } from "../types"

export interface UseDesignationsScreenOptions {
  departmentId?: string
  enabled?: boolean
  onCreatePress?: () => void
  onDesignationPress?: (designation: DesignationSummaryResponse) => void
  onEditPress?: (designation: DesignationSummaryResponse) => void
  onArchivePress?: (designation: DesignationSummaryResponse) => void
  onDeletePress?: (designation: DesignationSummaryResponse) => void
  onRestorePress?: (designation: DesignationSummaryResponse) => void
}

export function useDesignationsScreen(
  options: UseDesignationsScreenOptions = {}
) {
  const {
    departmentId,
    enabled = true,
    onCreatePress,
    onEditPress,
    onArchivePress,
    onDeletePress,
    onRestorePress,
  } = options

  const [createOpen, setCreateOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)
  const [archiveOpen, setArchiveOpen] = React.useState(false)
  const [deleteAlertOpen, setDeleteAlertOpen] = React.useState(false)
  const [restoreAlertOpen, setRestoreAlertOpen] = React.useState(false)
  const [selectedDesignation, setSelectedDesignation] =
    React.useState<DesignationSummaryResponse | null>(null)

  const [statusTab, setStatusTab] =
    React.useState<DesignationStatusTab>("active")
  const [search, setSearch] = React.useState("")
  const [searchOpen, setSearchOpen] = React.useState(false)

  const {
    data: designations = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useDesignationsQuery(
    {
      departmentId,
      status: statusTab,
      search: search.trim() || undefined,
      includeArchived: true,
    },
    enabled
  )

  const { data: allActiveDesignations = [] } = useDesignationsQuery(
    {
      departmentId,
      status: "active",
      includeArchived: false,
    },
    enabled
  )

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
    (designation: DesignationSummaryResponse) => {
      setSelectedDesignation(designation)
      if (onEditPress) {
        onEditPress(designation)
      } else {
        setEditOpen(true)
      }
    },
    [onEditPress]
  )

  const handleArchivePress = React.useCallback(
    (designation: DesignationSummaryResponse) => {
      setSelectedDesignation(designation)
      if (onArchivePress) {
        onArchivePress(designation)
      } else {
        setArchiveOpen(true)
      }
    },
    [onArchivePress]
  )

  const handleDeletePress = React.useCallback(
    (designation: DesignationSummaryResponse) => {
      setSelectedDesignation(designation)
      if (onDeletePress) {
        onDeletePress(designation)
      } else {
        setDeleteAlertOpen(true)
      }
    },
    [onDeletePress]
  )

  const handleRestorePress = React.useCallback(
    (designation: DesignationSummaryResponse) => {
      setSelectedDesignation(designation)
      if (onRestorePress) {
        onRestorePress(designation)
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
    deleteAlertOpen,
    setDeleteAlertOpen,
    restoreAlertOpen,
    setRestoreAlertOpen,
    selectedDesignation,
    setSelectedDesignation,
    statusTab,
    setStatusTab,
    toggleStatusTab,
    search,
    setSearch,
    searchOpen,
    setSearchOpen,
    handleCloseSearch,
    handleCreatePress,
    handleEditPress,
    handleArchivePress,
    handleDeletePress,
    handleRestorePress,
    designations,
    allActiveDesignations,
    isLoading,
    isFetching,
    error,
    refetch,
  }
}
