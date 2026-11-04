import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import * as React from "react"
import { useDesignationsQuery } from "../api/designation-queries"
import type { DesignationStatusTab } from "../types"

export interface UseDesignationsScreenOptions {
  onCreatePress?: () => void
  onDesignationPress?: (designation: DesignationSummaryResponse) => void
  onDesignationActionsPress?: (designation: DesignationSummaryResponse) => void
  onEditPress?: (designation: DesignationSummaryResponse) => void
  onArchivePress?: (designation: DesignationSummaryResponse) => void
  onRestorePress?: (designation: DesignationSummaryResponse) => void
}

export function useDesignationsScreen(
  options: UseDesignationsScreenOptions = {}
) {
  const {
    onCreatePress,
    onDesignationActionsPress,
    onEditPress,
    onArchivePress,
    onRestorePress,
  } = options

  const [createOpen, setCreateOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)
  const [actionSheetOpen, setActionSheetOpen] = React.useState(false)
  const [archiveOpen, setArchiveOpen] = React.useState(false)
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
  } = useDesignationsQuery({
    status: statusTab,
    search: search.trim() || undefined,
    includeArchived: true,
  })

  const { data: allActiveDesignations = [] } = useDesignationsQuery({
    status: "active",
    includeArchived: false,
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

  const handleDesignationActionsPress = React.useCallback(
    (designation: DesignationSummaryResponse) => {
      setSelectedDesignation(designation)
      if (onDesignationActionsPress) {
        onDesignationActionsPress(designation)
      } else {
        setActionSheetOpen(true)
      }
    },
    [onDesignationActionsPress]
  )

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
    actionSheetOpen,
    setActionSheetOpen,
    archiveOpen,
    setArchiveOpen,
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
    handleDesignationActionsPress,
    handleEditPress,
    handleArchivePress,
    handleRestorePress,
    designations,
    allActiveDesignations,
    isLoading,
    isFetching,
    error,
    refetch,
  }
}
