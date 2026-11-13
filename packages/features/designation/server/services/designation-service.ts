import type {
  ArchiveDesignationInput,
  CreateDesignationOutput,
  ListDesignationsQuery,
  UpdateDesignationOutput,
} from "@krew/contracts-designation"
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@krew/infra/errors"
import { buildRowPatch } from "@krew/infra/validation"

import type { DesignationRecord, DesignationSummary } from "../dtos/designation"
import type { IDesignationRepository } from "../repositories/designation-repository"

export class DesignationService {
  constructor(private readonly designations: IDesignationRepository) {}

  async createDesignation(
    params: CreateDesignationOutput
  ): Promise<DesignationRecord> {
    const existingName = await this.designations.findByName(
      params.name,
      params.departmentId
    )
    if (existingName) {
      throw new ConflictError(
        "DESIGNATION_NAME_EXISTS",
        `Designation with name "${params.name}" already exists`,
        { name: params.name }
      )
    }

    return this.designations.create({
      name: params.name,
      description: params.description ?? null,
      departmentId: params.departmentId ?? null,
    })
  }

  async updateDesignation(
    id: string,
    params: UpdateDesignationOutput
  ): Promise<DesignationRecord> {
    const current = await this.designations.findById(id)
    if (!current) {
      throw new NotFoundError(
        "DESIGNATION_NOT_FOUND",
        `Designation with id "${id}" was not found`,
        { id }
      )
    }

    const nextName = params.name ?? current.name
    const nextDescription =
      params.description !== undefined
        ? params.description
        : current.description
    const nextDepartmentId =
      params.departmentId !== undefined
        ? params.departmentId
        : current.departmentId

    if (
      (params.name !== undefined && params.name !== current.name) ||
      (params.departmentId !== undefined &&
        params.departmentId !== current.departmentId)
    ) {
      const existingName = await this.designations.findByName(
        nextName,
        nextDepartmentId
      )
      if (existingName && existingName.id !== id) {
        throw new ConflictError(
          "DESIGNATION_NAME_EXISTS",
          `Designation with name "${nextName}" already exists`,
          { name: nextName }
        )
      }
    }

    const patch = buildRowPatch(
      {
        name: current.name,
        description: current.description,
        departmentId: current.departmentId,
      },
      {
        name: nextName,
        description: nextDescription,
        departmentId: nextDepartmentId,
      }
    )

    if (Object.keys(patch).length === 0) {
      return current
    }

    const updated = await this.designations.update(id, patch)
    if (!updated) {
      throw new NotFoundError(
        "DESIGNATION_NOT_FOUND",
        `Designation with id "${id}" was not found`,
        { id }
      )
    }

    return updated
  }

  async getDesignation(id: string): Promise<DesignationRecord> {
    const record = await this.designations.findById(id)
    if (!record) {
      throw new NotFoundError(
        "DESIGNATION_NOT_FOUND",
        `Designation with id "${id}" not found`,
        { id }
      )
    }
    return record
  }

  async listDesignations(
    filter: ListDesignationsQuery
  ): Promise<DesignationSummary[]> {
    return this.designations.list(filter)
  }

  async transferMembers(
    userIds: string[],
    targetDesignationId: string
  ): Promise<{ transferredCount: number }> {
    const target = await this.designations.findById(targetDesignationId)
    if (!target) {
      throw new NotFoundError(
        "TARGET_DESIGNATION_NOT_FOUND",
        `Target designation "${targetDesignationId}" not found`,
        { targetDesignationId }
      )
    }

    if (target.archivedAt !== null) {
      throw new ConflictError(
        "CANNOT_TRANSFER_TO_ARCHIVED",
        "Cannot transfer employees to an archived designation",
        { targetDesignationId }
      )
    }

    const count = await this.designations.transferMembers(
      userIds,
      targetDesignationId
    )
    return { transferredCount: count }
  }

  async archiveDesignation(
    id: string,
    params: ArchiveDesignationInput
  ): Promise<{ reassignedCount: number }> {
    const current = await this.designations.findById(id)
    if (!current) {
      throw new NotFoundError(
        "DESIGNATION_NOT_FOUND",
        `Designation with id "${id}" was not found`,
        { id }
      )
    }

    if (current.archivedAt !== null) {
      throw new ConflictError(
        "DESIGNATION_ALREADY_ARCHIVED",
        `Designation "${current.name}" is already archived`,
        { id }
      )
    }

    const activeMembers = await this.designations.countActiveMembers(id)

    if (activeMembers > 0 && !params.reassignTo) {
      throw new ValidationError(
        "CANNOT_ARCHIVE_WITH_ACTIVE_MEMBERS",
        `Cannot archive designation with ${activeMembers} active member(s). Reassign them first.`,
        { id, activeMembers }
      )
    }

    if (params.reassignTo === id) {
      throw new ValidationError(
        "CANNOT_REASSIGN_TO_SELF",
        "Target designation cannot be the same as the archived designation",
        { id, reassignTo: params.reassignTo }
      )
    }

    if (params.reassignTo) {
      const target = await this.designations.findById(params.reassignTo)
      if (!target) {
        throw new NotFoundError(
          "TARGET_DESIGNATION_NOT_FOUND",
          `Target designation "${params.reassignTo}" not found`,
          { targetDesignationId: params.reassignTo }
        )
      }

      if (target.archivedAt !== null) {
        throw new ConflictError(
          "CANNOT_REASSIGN_TO_ARCHIVED",
          "Cannot reassign employees to an archived designation",
          { targetDesignationId: params.reassignTo }
        )
      }
    }

    return this.designations.archiveWithReassignment(
      id,
      params.remark ?? null,
      params.reassignTo ?? undefined
    )
  }

  async deleteDesignation(id: string): Promise<DesignationRecord> {
    const current = await this.designations.findById(id)
    if (!current) {
      throw new NotFoundError(
        "DESIGNATION_NOT_FOUND",
        `Designation with id "${id}" was not found`,
        { id }
      )
    }

    const memberCount = await this.designations.countAllMembers(id)
    if (memberCount > 0) {
      throw new ConflictError(
        "DESIGNATION_HAS_MEMBERS",
        `Cannot delete designation with ${memberCount} employee(s). Reassign them first.`,
        { id, memberCount }
      )
    }

    return this.designations.delete(id)
  }

  async unarchiveDesignation(id: string): Promise<DesignationRecord> {
    const current = await this.designations.findById(id)
    if (!current) {
      throw new NotFoundError(
        "DESIGNATION_NOT_FOUND",
        `Designation with id "${id}" was not found`,
        { id }
      )
    }

    if (current.archivedAt === null) {
      return current
    }

    const activeWithSameName = await this.designations.findActiveByName(
      current.name,
      current.departmentId,
      id
    )
    if (activeWithSameName) {
      throw new ConflictError(
        "DESIGNATION_NAME_EXISTS",
        `Cannot restore designation: an active designation with name "${current.name}" already exists`,
        { name: current.name }
      )
    }

    await this.designations.unarchive(id)
    const restored = await this.designations.findById(id)
    return restored!
  }
}
