import type {
  ArchiveEmployeeInput,
  ArchiveEmployeeResponse,
  CreateEmployeeInput,
  EmployeeResponse,
  GetEmployeesQuery,
  UnarchiveEmployeeResponse,
  UpdateEmployeeInput,
} from "@krew/contracts-employee"
import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { employeeApi } from "./employee-api"

export const employeeKeys = {
  all: ["employees"] as const,
  lists: () => [...employeeKeys.all, "list"] as const,
  list: (params?: GetEmployeesQuery) =>
    [...employeeKeys.lists(), params] as const,
  details: () => [...employeeKeys.all, "detail"] as const,
  detail: (id: string) => [...employeeKeys.details(), id] as const,
}

export function employeesQuery(params: GetEmployeesQuery = {}) {
  return queryOptions({
    queryKey: employeeKeys.list(params),
    queryFn: ({ signal }) => employeeApi.getEmployees(params, { signal }),
  })
}

export function useEmployeesQuery(
  params: GetEmployeesQuery = {},
  options?: { enabled?: boolean }
) {
  return useQuery({
    ...employeesQuery(params),
    enabled: options?.enabled,
  })
}

export function employeeQuery(id: string) {
  return queryOptions({
    queryKey: employeeKeys.detail(id),
    queryFn: ({ signal }) => employeeApi.getEmployee(id, { signal }),
  })
}

export function useEmployeeQuery(id: string) {
  return useQuery(employeeQuery(id))
}

export function useCreateEmployeeMutation() {
  const queryClient = useQueryClient()

  return useMutation<EmployeeResponse, Error, CreateEmployeeInput>({
    mutationFn: (input: CreateEmployeeInput) =>
      employeeApi.createEmployee(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all })
    },
  })
}

export function useUpdateEmployeeMutation(id: string) {
  const queryClient = useQueryClient()

  return useMutation<EmployeeResponse, Error, UpdateEmployeeInput>({
    mutationFn: (input: UpdateEmployeeInput) =>
      employeeApi.updateEmployee(id, input),
    onSuccess: (data) => {
      queryClient.setQueryData(employeeKeys.detail(id), data)
      queryClient.invalidateQueries({ queryKey: employeeKeys.all })
    },
  })
}

export function useArchiveEmployeeMutation() {
  const queryClient = useQueryClient()

  return useMutation<
    ArchiveEmployeeResponse,
    Error,
    { id: string; input?: ArchiveEmployeeInput }
  >({
    mutationFn: ({ id, input }) => employeeApi.archiveEmployee(id, input),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() })
    },
  })
}

export function useUnarchiveEmployeeMutation() {
  const queryClient = useQueryClient()

  return useMutation<UnarchiveEmployeeResponse, Error, string>({
    mutationFn: (id: string) => employeeApi.unarchiveEmployee(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() })
    },
  })
}

export function useDeleteEmployeeMutation() {
  const queryClient = useQueryClient()

  return useMutation<EmployeeResponse, Error, string>({
    mutationFn: (id: string) => employeeApi.deleteEmployee(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all })
    },
  })
}
