import { toApiError } from "@krew/infra/api-error"
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import type {
  ArchiveEmployeeInput,
  CreateEmployeeInput,
  GetEmployeesQuery,
  UpdateEmployeeInput,
} from "../types"
import { employeeApi } from "./employee-api"

export const employeeKeys = {
  all: ["employees"] as const,
  lists: () => [...employeeKeys.all, "list"] as const,
  list: (filters?: Partial<GetEmployeesQuery>) =>
    [...employeeKeys.lists(), filters ?? {}] as const,
  details: () => [...employeeKeys.all, "detail"] as const,
  detail: (id: string) => [...employeeKeys.details(), id] as const,
}

export function useEmployeesQuery(
  filters?: Partial<GetEmployeesQuery>,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: employeeKeys.list(filters),
    queryFn: ({ signal }) => employeeApi.getEmployees(filters, { signal }),
    enabled: options?.enabled,
  })
}

export function useInfiniteEmployeesQuery(
  filters?: Omit<Partial<GetEmployeesQuery>, "page">
) {
  return useInfiniteQuery({
    queryKey: [...employeeKeys.list(filters), "infinite"] as const,
    queryFn: ({ pageParam = 1, signal }) =>
      employeeApi.getEmployees(
        {
          ...filters,
          page: pageParam,
          pageSize: filters?.pageSize ?? 20,
        },
        { signal }
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.page < lastPage.totalPages) {
        return lastPage.page + 1
      }
      return undefined
    },
  })
}

export function useEmployeeQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: employeeKeys.detail(id),
    queryFn: ({ signal }) => employeeApi.getEmployeeById(id, { signal }),
    enabled: Boolean(id) && enabled,
    retry: (failureCount, error) => {
      const apiErr = toApiError(error)
      if (
        apiErr.kind === "aborted" ||
        apiErr.kind === "not_found" ||
        apiErr.status === 404
      ) {
        return false
      }
      return failureCount < 1
    },
  })
}

export function useCreateEmployeeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateEmployeeInput) =>
      employeeApi.createEmployee(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() })
    },
  })
}

export function useUpdateEmployeeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateEmployeeInput }) =>
      employeeApi.updateEmployee(id, input),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(variables.id),
      })
    },
  })
}

export function useArchiveEmployeeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input?: ArchiveEmployeeInput }) =>
      employeeApi.archiveEmployee(id, input),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(variables.id),
      })
    },
  })
}

export function useUnarchiveEmployeeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => employeeApi.unarchiveEmployee(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(id),
      })
    },
  })
}

export function useDeleteEmployeeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => employeeApi.deleteEmployee(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: employeeKeys.detail(id),
      })
    },
  })
}
