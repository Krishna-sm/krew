import { apiClient, apiResponse, type ApiClient } from "@/lib/api"
import type {
  CreateEmployeeInput,
  EmployeeResponse,
} from "@krew/contracts-employee"

export function createEmployeeApi(client: ApiClient = apiClient) {
  return {
    async createEmployee(
      input: CreateEmployeeInput
    ): Promise<EmployeeResponse> {
      return apiResponse<EmployeeResponse>(
        client.api.employees.$post({
          json: input,
        }),
        "create employee"
      )
    },
  }
}

export type EmployeeApi = ReturnType<typeof createEmployeeApi>
export const employeeApi = createEmployeeApi()
