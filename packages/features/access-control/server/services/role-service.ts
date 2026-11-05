import {
  type CreateRoleInput,
  GRANT_ALL,
  type RuleSet,
  rulesFromRows,
  type StoredRule,
  type UpdateRoleInput,
} from "@krew/contracts-access-control"
import {
  AuthorizationError,
  ConflictError,
  NotFoundError,
} from "@krew/infra/errors"
import type {
  IAccessControlRepository,
  RoleRecord,
  RoleSummary,
} from "../repositories/access-control-repository"

function toStoredRules(rules: RuleSet): StoredRule[] {
  return Object.entries(rules).flatMap(([resource, actions]) =>
    Object.entries(actions ?? {}).flatMap(([action, scopes]) =>
      scopes ? [{ resource, action, scopes }] : []
    )
  )
}

export class RoleService {
  constructor(private readonly repository: IAccessControlRepository) {}

  listRoles(): Promise<RoleSummary[]> {
    return this.repository.listRoles()
  }

  async createRole(input: CreateRoleInput): Promise<RoleRecord> {
    const name = input.name.trim()
    const existing = await this.repository.findRoleByName(name)
    if (existing) {
      throw new ConflictError(
        "ROLE_NAME_EXISTS",
        `A role with the name "${name}" already exists`,
        { name }
      )
    }
    return this.repository.createRole({ name })
  }

  async editRole(roleId: string, input: UpdateRoleInput): Promise<RoleRecord> {
    const found = await this.findRole(roleId)
    if (found.locked) {
      throw new AuthorizationError(
        "ROLE_LOCKED",
        `Role ${found.name} is locked and cannot be renamed`,
        { roleId }
      )
    }

    const name = input.name.trim()
    if (name.toLowerCase() === found.name.toLowerCase()) {
      if (name === found.name) return found
      return this.repository.editRole(roleId, { name })
    }

    const existing = await this.repository.findRoleByName(name)
    if (existing && existing.id !== roleId) {
      throw new ConflictError(
        "ROLE_NAME_EXISTS",
        `A role with the name "${name}" already exists`,
        { name }
      )
    }

    return this.repository.editRole(roleId, { name })
  }

  async deleteRole(roleId: string): Promise<void> {
    const found = await this.findRole(roleId)
    if (found.locked) {
      throw new AuthorizationError(
        "ROLE_LOCKED",
        `Role ${found.name} is locked and cannot be deleted`,
        { roleId }
      )
    }

    const memberCount = await this.repository.countMembers(roleId)
    if (memberCount > 0) {
      throw new ConflictError(
        "ROLE_HAS_MEMBERS",
        `Cannot delete role with assigned members; reassign members first`,
        { roleId, memberCount }
      )
    }

    await this.repository.deleteRole(roleId)
  }

  async getRules(roleId: string): Promise<RuleSet> {
    const found = await this.findRole(roleId)
    if (found.locked) return GRANT_ALL
    return rulesFromRows(await this.repository.findRules(roleId))
  }

  async replaceRules(roleId: string, rules: RuleSet): Promise<RuleSet> {
    const found = await this.findRole(roleId)
    if (found.locked) {
      throw new AuthorizationError(
        "ROLE_LOCKED",
        `Role ${found.name} is locked: it holds every permission and its rules cannot be edited`,
        { roleId }
      )
    }
    await this.repository.replaceRules(roleId, toStoredRules(rules))
    return rulesFromRows(await this.repository.findRules(roleId))
  }

  private async findRole(roleId: string): Promise<RoleRecord> {
    const found = await this.repository.findRole(roleId)
    if (!found) {
      throw new NotFoundError("ROLE_NOT_FOUND", `Role ${roleId} not found`, {
        roleId,
      })
    }
    return found
  }
}
