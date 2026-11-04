import type { DesignationRecord, DesignationSummary } from "../dtos/designation"

export interface IDesignationRepository {
  findById(id: string): Promise<DesignationRecord | null>
  findByName(name: string): Promise<DesignationRecord | null>
  findActiveByName(
    name: string,
    excludeId?: string
  ): Promise<DesignationRecord | null>
  list(filter?: {
    search?: string
    includeArchived?: boolean
    status?: "active" | "archived"
  }): Promise<DesignationSummary[]>
  create(data: {
    name: string
    description?: string | null
  }): Promise<DesignationRecord>
  update(
    id: string,
    patch: Partial<{
      name: string
      description: string | null
      archivedAt: Date | null
      remark: string | null
    }>
  ): Promise<DesignationRecord | null>
  countActiveMembers(designationId: string): Promise<number>
  transferMembers(
    userIds: string[],
    targetDesignationId: string
  ): Promise<number>
  archiveWithReassignment(
    id: string,
    remark?: string | null,
    reassignToId?: string
  ): Promise<{ reassignedCount: number }>
  unarchive(id: string): Promise<void>
}
