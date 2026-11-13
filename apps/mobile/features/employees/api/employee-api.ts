import { apiClient, apiResponse, type ApiClient } from "@/lib/api-client"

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
      query?: Partial<GetEmployeesQuery>
    ): Promise<EmployeeListResponse> {
      return apiResponse<EmployeeListResponse>(
        client.api.employees.$get({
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
        }),
        "fetch employees"
      )
    },

    async getEmployeeById(id: string): Promise<EmployeeResponse> {
      return apiResponse<EmployeeResponse>(
        client.api.employees[":id"].$get({
          param: { id },
        }),
        "fetch employee details"
      )
    },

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

    async updateEmployee(
      id: string,
      input: UpdateEmployeeInput
    ): Promise<EmployeeResponse> {
      return apiResponse<EmployeeResponse>(
        client.api.employees[":id"].$patch({
          param: { id },
          json: input,
        }),
        "update employee"
      )
    },

    async archiveEmployee(
      id: string,
      input?: ArchiveEmployeeInput
    ): Promise<ArchiveEmployeeResponse> {
      return apiResponse<ArchiveEmployeeResponse>(
        client.api.employees[":id"].archive.$post({
          param: { id },
          json: input ?? {},
        }),
        "archive employee"
      )
    },

    async unarchiveEmployee(id: string): Promise<UnarchiveEmployeeResponse> {
      return apiResponse<UnarchiveEmployeeResponse>(
        client.api.employees[":id"].unarchive.$post({
          param: { id },
        }),
        "unarchive employee"
      )
    },

    async deleteEmployee(id: string): Promise<EmployeeResponse> {
      return apiResponse<EmployeeResponse>(
        client.api.employees[":id"].$delete({
          param: { id },
        }),
        "delete employee"
      )
    },
  }
}

export const employeeApi = createEmployeeApi()
