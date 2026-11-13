import type {
  DepartmentMember,
  DepartmentRecord,
  DepartmentSummary,
} from "../dtos/department"

export interface IDepartmentRepository {
  findById(id: string): Promise<DepartmentRecord | null>
  findBySlug(slug: string): Promise<DepartmentRecord | null>
  findByName(name: string): Promise<DepartmentRecord | null>
  findByCode(code: string): Promise<DepartmentRecord | null>
  findActiveByName(
    name: string,
    excludeId?: string
  ): Promise<DepartmentRecord | null>
  findActiveByCode(
    code: string,
    excludeId?: string
  ): Promise<DepartmentRecord | null>
  list(filter?: {
    search?: string
    includeArchived?: boolean
    status?: "active" | "archived"
  }): Promise<DepartmentSummary[]>
  create(data: {
    name: string
    code: string
    slug: string
    description?: string | null
    leadId?: string | null
  }): Promise<DepartmentRecord>
  update(
    id: string,
    patch: Partial<{
      name: string
      code: string
      slug: string
      description: string | null
      leadId: string | null
      archivedAt: Date | null
      remark: string | null
    }>
  ): Promise<DepartmentRecord | null>
  archive(id: string, remark: string): Promise<void>
  unarchive(id: string): Promise<void>
  countActiveMembers(departmentId: string): Promise<number>
  countAllMembers(departmentId: string): Promise<number>
  delete(id: string): Promise<DepartmentRecord>
  findMembers(departmentId: string): Promise<DepartmentMember[]>
  transferMembers(
    userIds: string[],
    targetDepartmentId: string
  ): Promise<number>
}
