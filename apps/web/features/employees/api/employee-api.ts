import type {
  ArchiveEmployeeInput,
  ArchiveEmployeeResponse,
  CheckEmployeeAvailabilityQuery,
  CreateEmployeeInput,
  EmployeeAvailabilityResponse,
  EmployeeListResponse,
  EmployeeResponse,
  GetEmployeesQuery,
  UnarchiveEmployeeResponse,
  UpdateEmployeeInput,
} from "@krew/contracts-employee"
import * as React from "react"

import {
  apiClient,
  apiResponse,
  rpcInitOptions,
  type ApiClient,
  type ApiRequestOptions,
} from "@/lib/api"

export function createEmployeeApi(client: ApiClient = apiClient) {
  return {
    async getEmployees(
      query: GetEmployeesQuery = {},
      options?: ApiRequestOptions
    ): Promise<EmployeeListResponse> {
      return apiResponse<EmployeeListResponse>(
        client.api.employees.$get(
          {
            query: {
              search: query.search || undefined,
              departmentId: query.departmentId || undefined,
              designationId: query.designationId || undefined,
              roleId: query.roleId || undefined,
              status: query.status || undefined,
              page: query.page !== undefined ? String(query.page) : undefined,
              pageSize:
                query.pageSize !== undefined
                  ? String(query.pageSize)
                  : undefined,
              sortBy: query.sortBy || undefined,
              sortOrder: query.sortOrder || undefined,
            },
          },
          ...rpcInitOptions(options)
        ),
        "get employees"
      )
    },

    async createEmployee(
      input: CreateEmployeeInput,
      options?: ApiRequestOptions
    ): Promise<EmployeeResponse> {
      return apiResponse<EmployeeResponse>(
        client.api.employees.$post(
          {
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "create employee"
      )
    },

    async checkAvailability(
      query: CheckEmployeeAvailabilityQuery,
      options?: ApiRequestOptions
    ): Promise<EmployeeAvailabilityResponse> {
      return apiResponse<EmployeeAvailabilityResponse>(
        client.api.employees["check-availability"].$get(
          {
            query: {
              email: query.email || undefined,
              phoneNumber: query.phoneNumber || undefined,
              excludeUserId: query.excludeUserId || undefined,
            },
          },
          ...rpcInitOptions(options)
        ),
        "check employee availability"
      )
    },

    async getEmployee(
      id: string,
      options?: ApiRequestOptions
    ): Promise<EmployeeResponse> {
      return apiResponse<EmployeeResponse>(
        client.api.employees[":id"].$get(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        `get employee ${id}`
      )
    },

    async updateEmployee(
      id: string,
      input: UpdateEmployeeInput,
      options?: ApiRequestOptions
    ): Promise<EmployeeResponse> {
      return apiResponse<EmployeeResponse>(
        client.api.employees[":id"].$patch(
          {
            param: { id },
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        `update employee ${id}`
      )
    },

    async archiveEmployee(
      id: string,
      input: ArchiveEmployeeInput = {},
      options?: ApiRequestOptions
    ): Promise<ArchiveEmployeeResponse> {
      return apiResponse<ArchiveEmployeeResponse>(
        client.api.employees[":id"].archive.$post(
          {
            param: { id },
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        `archive employee ${id}`
      )
    },

    async unarchiveEmployee(
      id: string,
      options?: ApiRequestOptions
    ): Promise<UnarchiveEmployeeResponse> {
      return apiResponse<UnarchiveEmployeeResponse>(
        client.api.employees[":id"].unarchive.$post(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        `unarchive employee ${id}`
      )
    },

    async deleteEmployee(
      id: string,
      options?: ApiRequestOptions
    ): Promise<EmployeeResponse> {
      return apiResponse<EmployeeResponse>(
        client.api.employees[":id"].$delete(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        `delete employee ${id}`
      )
    },
  }
}

export type EmployeeApi = ReturnType<typeof createEmployeeApi>
export const employeeApi = createEmployeeApi()

export function useEmployeeApi(client: ApiClient = apiClient): EmployeeApi {
  return React.useMemo(() => createEmployeeApi(client), [client])
}
