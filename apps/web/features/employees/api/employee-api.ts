import { apiClient, apiResponse, type ApiClient } from "@/lib/api"
import type {
  CheckEmployeeAvailabilityQuery,
  CreateEmployeeInput,
  EmployeeAvailabilityResponse,
  EmployeeResponse,
  UpdateEmployeeInput,
} from "@krew/contracts-employee"
import * as React from "react"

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

    async checkAvailability(
      query: CheckEmployeeAvailabilityQuery
    ): Promise<EmployeeAvailabilityResponse> {
      return apiResponse<EmployeeAvailabilityResponse>(
        client.api.employees["check-availability"].$get({
          query: {
            email: query.email || undefined,
            phoneNumber: query.phoneNumber || undefined,
            excludeUserId: query.excludeUserId || undefined,
          },
        }),
        "check employee availability"
      )
    },

    async getEmployee(id: string): Promise<EmployeeResponse> {
      return apiResponse<EmployeeResponse>(
        client.api.employees[":id"].$get({
          param: { id },
        }),
        `get employee ${id}`
      )
    },

    async updateEmployee(
      id: string,
      input: UpdateEmployeeInput
    ): Promise<EmployeeResponse> {
      return apiResponse<EmployeeResponse>(
        client.api.employees[":id"].$patch({
          param: { id },
          json: input,
        }),
        `update employee ${id}`
      )
    },
  }
}

export type EmployeeApi = ReturnType<typeof createEmployeeApi>
export const employeeApi = createEmployeeApi()

export function useEmployeeApi(client: ApiClient = apiClient): EmployeeApi {
  return React.useMemo(() => createEmployeeApi(client), [client])
}
