import type {
  CreateEmployeeInput,
  EmployeeResponse,
} from "@krew/contracts-employee"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { employeeApi } from "./employee-api"

export const employeeKeys = {
  all: ["employees"] as const,
  lists: () => [...employeeKeys.all, "list"] as const,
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
