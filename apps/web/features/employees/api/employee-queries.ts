import type {
  CreateEmployeeInput,
  EmployeeResponse,
  GetEmployeesQuery,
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
    queryFn: () => employeeApi.getEmployees(params),
  })
}

export function useEmployeesQuery(params: GetEmployeesQuery = {}) {
  return useQuery(employeesQuery(params))
}

export function employeeQuery(id: string) {
  return queryOptions({
    queryKey: employeeKeys.detail(id),
    queryFn: () => employeeApi.getEmployee(id),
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
