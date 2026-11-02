import {
  GRANT_ALL,
  type RuleSet,
  rulesFromRows,
  type StoredRule,
} from "@krew/contracts-access-control"
import { AuthorizationError, NotFoundError } from "@krew/infra/errors"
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
