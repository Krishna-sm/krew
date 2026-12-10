import {
  apiClient,
  apiResponse,
  rpcInitOptions,
  type ApiClient,
  type ApiRequestOptions,
} from "@/lib/api-client"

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
} from "../types"

export function createEmployeeApi(client: ApiClient = apiClient) {
  return {
    async getEmployees(
      query?: Partial<GetEmployeesQuery>,
      options?: ApiRequestOptions
    ): Promise<EmployeeListResponse> {
      return apiResponse<EmployeeListResponse>(
        client.api.employees.$get(
          {
            query: {
              search: query?.search || undefined,
              status: query?.status,
              departmentId: query?.departmentId,
              designationId: query?.designationId,
              roleId: query?.roleId,
              page: query?.page !== undefined ? String(query.page) : undefined,
              pageSize:
                query?.pageSize !== undefined
                  ? String(query.pageSize)
                  : undefined,
              sortBy: query?.sortBy,
              sortOrder: query?.sortOrder,
            },
          },
          ...rpcInitOptions(options)
        ),
        "fetch employees"
      )
    },

    async getEmployeeById(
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
        "fetch employee details"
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
        "update employee"
      )
    },

    async archiveEmployee(
      id: string,
      input?: ArchiveEmployeeInput,
      options?: ApiRequestOptions
    ): Promise<ArchiveEmployeeResponse> {
      return apiResponse<ArchiveEmployeeResponse>(
        client.api.employees[":id"].archive.$post(
          {
            param: { id },
            json: input ?? {},
          },
          ...rpcInitOptions(options)
        ),
        "archive employee"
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
        "unarchive employee"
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
        "delete employee"
      )
    },
  }
}

export const employeeApi = createEmployeeApi()
