"use client"

import type { EmployeeSummaryResponse } from "@krew/contracts-employee"
import { useT } from "@krew/locals/client"
import { Field } from "@krew/ui/components/field"
import { Select, SelectOption } from "@krew/ui/components/select"
import * as React from "react"

import { useEmployeesQuery } from "../api"

export function useReportingManagerCandidates(excludeEmployeeId?: string) {
  const employeesQuery = useEmployeesQuery({
    status: "active",
    sortBy: "name",
    sortOrder: "asc",
    pageSize: 100,
  })

  const candidates = React.useMemo<EmployeeSummaryResponse[]>(() => {
    const items = employeesQuery.data?.items ?? []
    return excludeEmployeeId
      ? items.filter((emp) => emp.id !== excludeEmployeeId)
      : items
  }, [employeesQuery.data, excludeEmployeeId])

  const defaultManagerId = React.useMemo(() => {
    const root = candidates.find((emp) => emp.isRootAccount)
    return root?.id ?? candidates[0]?.id ?? ""
  }, [candidates])

  return {
    candidates,
    defaultManagerId,
    isLoading: employeesQuery.isLoading,
  }
}

export interface ManagerSelectFieldProps {
  id: string
  value: string
  candidates: readonly EmployeeSummaryResponse[]
  errorMessage?: string
  onValueChange: (value: string) => void
}

export function ManagerSelectField({
  id,
  value,
  candidates,
  errorMessage,
  onValueChange,
}: ManagerSelectFieldProps) {
  const { t } = useT()

  return (
    <Field invalid={Boolean(errorMessage)}>
      <Field.Label htmlFor={id} required>
        {t("employee.create.managerLabel")}
      </Field.Label>
      <Select
        value={value}
        renderValue={(val) => {
          const match = candidates.find((emp) => emp.id === val)
          return match?.name ?? ""
        }}
        onValueChange={onValueChange}
        placeholder={t("employee.create.managerPlaceholder")}
      >
        {candidates.map((emp) => (
          <SelectOption key={emp.id} value={emp.id} label={emp.name}>
            {emp.designation ? `${emp.name} — ${emp.designation}` : emp.name}
          </SelectOption>
        ))}
      </Select>
      {errorMessage && <Field.Error>{errorMessage}</Field.Error>}
    </Field>
  )
}
