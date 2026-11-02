import { toSlug } from "@krew/contracts-department"
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@krew/infra/errors"
import type {
  DepartmentMember,
  DepartmentRecord,
  DepartmentSummary,
} from "../dtos/department"
import type { IDepartmentRepository } from "../repositories/department-repository"

export interface CreateDepartmentParams {
  name: string
  code: string
  description?: string | null
  leadId?: string | null
}

export interface UpdateDepartmentParams {
  name?: string
  code?: string
  description?: string | null
  leadId?: string | null
}

export class DepartmentService {
  constructor(private readonly departments: IDepartmentRepository) {}

  async createDepartment(
    params: CreateDepartmentParams
  ): Promise<DepartmentRecord> {
    const slug = toSlug(params.name)

    const existingName = await this.departments.findActiveByName(params.name)
    if (existingName) {
      throw new ConflictError(
        "DEPARTMENT_NAME_EXISTS",
        `Department with name "${params.name}" already exists`,
        { name: params.name }
      )
    }

    const existingCode = await this.departments.findActiveByCode(params.code)
    if (existingCode) {
      throw new ConflictError(
        "DEPARTMENT_CODE_EXISTS",
        `Department with code "${params.code}" already exists`,
        { code: params.code }
      )
    }

    const existingSlug = await this.departments.findActiveBySlug(slug)
    if (existingSlug) {
      throw new ConflictError(
        "DEPARTMENT_SLUG_EXISTS",
        `Department with slug "${slug}" already exists`,
        { slug }
      )
    }

    return this.departments.create({
      name: params.name.trim(),
      code: params.code.trim().toUpperCase(),
      slug,
      description: params.description?.trim() ?? null,
      leadId: params.leadId ?? null,
    })
  }

  async updateDepartment(
    id: string,
    params: UpdateDepartmentParams
  ): Promise<DepartmentRecord> {
    const current = await this.departments.findById(id)
    if (!current) {
      throw new NotFoundError(
        "DEPARTMENT_NOT_FOUND",
        `Department with id "${id}" was not found`,
        { id }
      )
    }

    const patch: Partial<{
      name: string
      code: string
      slug: string
      description: string | null
      leadId: string | null
    }> = {}

    if (params.name && params.name.trim() !== current.name) {
      const trimmedName = params.name.trim()
      const newSlug = toSlug(trimmedName)

      const existingName = await this.departments.findActiveByName(trimmedName)
      if (existingName && existingName.id !== id) {
        throw new ConflictError(
          "DEPARTMENT_NAME_EXISTS",
          `Department with name "${trimmedName}" already exists`,
          { name: trimmedName }
        )
      }

      const existingSlug = await this.departments.findActiveBySlug(newSlug)
      if (existingSlug && existingSlug.id !== id) {
        throw new ConflictError(
          "DEPARTMENT_SLUG_EXISTS",
          `Department with slug "${newSlug}" already exists`,
          { slug: newSlug }
        )
      }

      patch.name = trimmedName
      patch.slug = newSlug
    }

    if (params.code && params.code.trim().toUpperCase() !== current.code) {
      const trimmedCode = params.code.trim().toUpperCase()
      const existingCode = await this.departments.findActiveByCode(trimmedCode)
      if (existingCode && existingCode.id !== id) {
        throw new ConflictError(
          "DEPARTMENT_CODE_EXISTS",
          `Department with code "${trimmedCode}" already exists`,
          { code: trimmedCode }
        )
      }
      patch.code = trimmedCode
    }

    if (params.description !== undefined) {
      patch.description = params.description?.trim() ?? null
    }

    if (params.leadId !== undefined) {
      patch.leadId = params.leadId ?? null
    }

    const updated = await this.departments.update(id, patch)
    if (!updated) {
      throw new NotFoundError("DEPARTMENT_NOT_FOUND", "Department not found", {
        id,
      })
    }

    return updated
  }

  async getDepartment(identifier: string): Promise<DepartmentRecord> {
    const dept = await this.departments.findByIdOrSlug(identifier)
    if (!dept) {
      throw new NotFoundError(
        "DEPARTMENT_NOT_FOUND",
        `Department "${identifier}" not found`,
        { identifier }
      )
    }
    return dept
  }

  async listDepartments(filter?: {
    search?: string
    includeArchived?: boolean
  }): Promise<DepartmentSummary[]> {
    return this.departments.list(filter)
  }

  async archiveDepartment(id: string, remark: string): Promise<void> {
    if (!remark || !remark.trim()) {
      throw new ValidationError(
        "REMARK_REQUIRED",
        "A remark is required when archiving a department"
      )
    }

    const current = await this.departments.findById(id)
    if (!current) {
      throw new NotFoundError(
        "DEPARTMENT_NOT_FOUND",
        `Department with id "${id}" was not found`,
        { id }
      )
    }

    const activeMembers = await this.departments.countActiveMembers(id)
    if (activeMembers > 0) {
      throw new ValidationError(
        "CANNOT_ARCHIVE_WITH_ACTIVE_MEMBERS",
        `Cannot archive department with ${activeMembers} active member(s). Reassign them first.`,
        { id, activeMembers }
      )
    }

    await this.departments.archive(id, remark.trim())
  }

  async getDepartmentMembers(identifier: string): Promise<DepartmentMember[]> {
    const dept = await this.getDepartment(identifier)
    return this.departments.findMembers(dept.id)
  }

  async transferMembers(
    targetDepartmentId: string,
    userIds: string[]
  ): Promise<{ transferredCount: number }> {
    const targetDept = await this.departments.findById(targetDepartmentId)
    if (!targetDept) {
      throw new NotFoundError(
        "DEPARTMENT_NOT_FOUND",
        `Target department with id "${targetDepartmentId}" was not found`,
        { targetDepartmentId }
      )
    }

    if (targetDept.archivedAt) {
      throw new ValidationError(
        "TARGET_DEPARTMENT_ARCHIVED",
        "Cannot transfer members to an archived department",
        { targetDepartmentId }
      )
    }

    const count = await this.departments.transferMembers(
      userIds,
      targetDepartmentId
    )
    return { transferredCount: count }
  }
}
