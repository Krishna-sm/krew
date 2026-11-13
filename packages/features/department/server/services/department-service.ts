import {
  toSlug,
  type CreateDepartmentOutput,
  type ListDepartmentsQuery,
  type UpdateDepartmentOutput,
} from "@krew/contracts-department"
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@krew/infra/errors"
import { buildRowPatch } from "@krew/infra/validation"

import type {
  DepartmentMember,
  DepartmentRecord,
  DepartmentSummary,
} from "../dtos/department"
import type { IDepartmentRepository } from "../repositories/department-repository"

export class DepartmentService {
  constructor(private readonly departments: IDepartmentRepository) {}

  async createDepartment(
    params: CreateDepartmentOutput
  ): Promise<DepartmentRecord> {
    const slug = toSlug(params.name)

    const existingName = await this.departments.findByName(params.name)
    if (existingName) {
      throw new ConflictError(
        "DEPARTMENT_NAME_EXISTS",
        `Department with name "${params.name}" already exists`,
        { name: params.name }
      )
    }

    const existingCode = await this.departments.findByCode(params.code)
    if (existingCode) {
      throw new ConflictError(
        "DEPARTMENT_CODE_EXISTS",
        `Department with code "${params.code}" already exists`,
        { code: params.code }
      )
    }

    const existingSlug = await this.departments.findBySlug(slug)
    if (existingSlug) {
      throw new ConflictError(
        "DEPARTMENT_SLUG_EXISTS",
        `Department with slug "${slug}" already exists`,
        { slug }
      )
    }

    return this.departments.create({
      name: params.name,
      code: params.code,
      slug,
      description: params.description ?? null,
      leadId: params.leadId ?? null,
    })
  }

  async updateDepartment(
    id: string,
    params: UpdateDepartmentOutput
  ): Promise<DepartmentRecord> {
    const current = await this.departments.findById(id)
    if (!current) {
      throw new NotFoundError(
        "DEPARTMENT_NOT_FOUND",
        `Department with id "${id}" was not found`,
        { id }
      )
    }

    const nextName = params.name ?? current.name
    const nextCode = params.code ?? current.code
    const nextSlug = params.name !== undefined ? toSlug(nextName) : current.slug
    const nextDescription =
      params.description !== undefined
        ? params.description
        : current.description
    const nextLeadId =
      params.leadId !== undefined ? params.leadId : current.leadId

    if (nextName !== current.name) {
      const existingName = await this.departments.findByName(nextName)
      if (existingName && existingName.id !== id) {
        throw new ConflictError(
          "DEPARTMENT_NAME_EXISTS",
          `Department with name "${nextName}" already exists`,
          { name: nextName }
        )
      }
    }

    if (nextSlug !== current.slug) {
      const existingSlug = await this.departments.findBySlug(nextSlug)
      if (existingSlug && existingSlug.id !== id) {
        throw new ConflictError(
          "DEPARTMENT_SLUG_EXISTS",
          `Department with slug "${nextSlug}" already exists`,
          { slug: nextSlug }
        )
      }
    }

    if (nextCode !== current.code) {
      const existingCode = await this.departments.findByCode(nextCode)
      if (existingCode && existingCode.id !== id) {
        throw new ConflictError(
          "DEPARTMENT_CODE_EXISTS",
          `Department with code "${nextCode}" already exists`,
          { code: nextCode }
        )
      }
    }

    const patch = buildRowPatch(
      {
        name: current.name,
        code: current.code,
        slug: current.slug,
        description: current.description,
        leadId: current.leadId,
      },
      {
        name: nextName,
        code: nextCode,
        slug: nextSlug,
        description: nextDescription,
        leadId: nextLeadId,
      }
    )

    if (Object.keys(patch).length === 0) {
      return current
    }

    const updated = await this.departments.update(id, patch)
    if (!updated) {
      throw new NotFoundError("DEPARTMENT_NOT_FOUND", "Department not found", {
        id,
      })
    }

    return updated
  }

  async getDepartment(id: string): Promise<DepartmentRecord> {
    const dept = await this.departments.findById(id)
    if (!dept) {
      throw new NotFoundError(
        "DEPARTMENT_NOT_FOUND",
        `Department with id "${id}" was not found`,
        { id }
      )
    }
    return dept
  }

  async getDepartmentBySlug(slug: string): Promise<DepartmentRecord> {
    const dept = await this.departments.findBySlug(slug)
    if (!dept) {
      throw new NotFoundError(
        "DEPARTMENT_NOT_FOUND",
        `Department with slug "${slug}" was not found`,
        { slug }
      )
    }
    return dept
  }

  async listDepartments(
    filter: ListDepartmentsQuery
  ): Promise<DepartmentSummary[]> {
    return this.departments.list(filter)
  }

  async archiveDepartment(id: string, remark: string): Promise<void> {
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

    await this.departments.archive(id, remark)
  }

  async deleteDepartment(id: string): Promise<DepartmentRecord> {
    const current = await this.departments.findById(id)
    if (!current) {
      throw new NotFoundError(
        "DEPARTMENT_NOT_FOUND",
        `Department with id "${id}" was not found`,
        { id }
      )
    }

    const memberCount = await this.departments.countAllMembers(id)
    if (memberCount > 0) {
      throw new ConflictError(
        "DEPARTMENT_HAS_MEMBERS",
        `Cannot delete department with ${memberCount} member(s). Reassign them first.`,
        { id, memberCount }
      )
    }

    return this.departments.delete(id)
  }

  async unarchiveDepartment(id: string): Promise<DepartmentRecord> {
    const current = await this.departments.findById(id)
    if (!current) {
      throw new NotFoundError(
        "DEPARTMENT_NOT_FOUND",
        `Department with id "${id}" was not found`,
        { id }
      )
    }

    if (!current.archivedAt) {
      return current
    }

    const activeWithSameName = await this.departments.findActiveByName(
      current.name,
      id
    )
    if (activeWithSameName) {
      throw new ConflictError(
        "DEPARTMENT_NAME_EXISTS",
        `Cannot restore department: an active department with name "${current.name}" already exists`,
        { name: current.name }
      )
    }

    const activeWithSameCode = await this.departments.findActiveByCode(
      current.code,
      id
    )
    if (activeWithSameCode) {
      throw new ConflictError(
        "DEPARTMENT_CODE_EXISTS",
        `Cannot restore department: an active department with code "${current.code}" already exists`,
        { code: current.code }
      )
    }

    await this.departments.unarchive(id)
    const restored = await this.departments.findById(id)
    return restored!
  }

  async getDepartmentMembers(id: string): Promise<DepartmentMember[]> {
    const dept = await this.getDepartment(id)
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
