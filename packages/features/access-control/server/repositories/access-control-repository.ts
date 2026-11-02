import type { StoredRule } from "@krew/contracts-access-control"

export interface RoleRecord {
  id: string
  name: string
  locked: boolean
}

export interface RoleSummary extends RoleRecord {
  memberCount: number
}

export interface StoredActor {
  role: RoleRecord
  rules: StoredRule[]
}

export interface IAccessControlRepository {
  findActor(userId: string): Promise<StoredActor | null>
  listRoles(): Promise<RoleSummary[]>
  findRole(roleId: string): Promise<RoleRecord | null>
  findRules(roleId: string): Promise<StoredRule[]>
  replaceRules(roleId: string, rules: StoredRule[]): Promise<void>
}
