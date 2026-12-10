"use client"

import {
  buildReportingManagerOptions,
  DEFAULT_REPORTING_MANAGER,
  SUPER_ADMIN_MANAGER_VALUE,
  type ReportingManagerOption,
} from "@krew/contracts-employee"
import { useT } from "@krew/locals/client"
import { Field } from "@krew/ui/components/field"
import { Select, SelectOption } from "@krew/ui/components/select"
import * as React from "react"

import { useEmployeesQuery } from "../api"

export interface UseReportingManagerCandidatesOptions {
  departmentId?: string
  excludeEmployeeId?: string
}

export function useReportingManagerCandidates(
  options: UseReportingManagerCandidatesOptions = {}
) {
  const { departmentId, excludeEmployeeId } = options
  const hasDepartment = Boolean(departmentId)
  const employeesQuery = useEmployeesQuery(
    {
      status: "active",
      departmentId: departmentId || undefined,
      sortBy: "name",
      sortOrder: "asc",
      pageSize: 100,
    },
    { enabled: hasDepartment }
  )

  const candidates = React.useMemo<ReportingManagerOption[]>(
    () =>
      buildReportingManagerOptions(employeesQuery.data?.items ?? [], {
        departmentId,
        excludeEmployeeId,
      }),
    [departmentId, employeesQuery.data, excludeEmployeeId]
  )

  return {
    candidates,
    isLoading: hasDepartment && employeesQuery.isLoading,
  }
}

export interface ManagerSelectFieldProps {
  id: string
  value: string | null | undefined
  candidates: readonly ReportingManagerOption[]
  disabled?: boolean
  departmentSelected?: boolean
  errorMessage?: string
  onValueChange: (value: string | null) => void
}

export function ManagerSelectField({
  id,
  value,
  candidates,
  disabled = false,
  departmentSelected = false,
  errorMessage,
  onValueChange,
}: ManagerSelectFieldProps) {
  const { t } = useT()

  const selectValue = value === null ? SUPER_ADMIN_MANAGER_VALUE : (value ?? "")

  return (
    <Field invalid={Boolean(errorMessage)}>
      <Field.Label htmlFor={id} required>
        {t("employee.create.managerLabel")}
      </Field.Label>
      <Select
        disabled={disabled}
        value={selectValue}
        renderValue={(val) => {
          const match = candidates.find((opt) => opt.value === val)
          if (match) return match.name
          if (val === SUPER_ADMIN_MANAGER_VALUE) {
            return DEFAULT_REPORTING_MANAGER.name
          }
          return ""
        }}
        onValueChange={(val) => {
          onValueChange(val === SUPER_ADMIN_MANAGER_VALUE ? null : val)
        }}
        placeholder={
          departmentSelected
            ? t("employee.create.managerPlaceholder")
            : t("employee.create.managerSelectDepartmentFirst")
        }
      >
        {candidates.map((opt) => (
          <SelectOption key={opt.value} value={opt.value} label={opt.name}>
            {opt.designation ? `${opt.name} — ${opt.designation}` : opt.name}
          </SelectOption>
        ))}
      </Select>
      {errorMessage && <Field.Error>{errorMessage}</Field.Error>}
    </Field>
  )
}
