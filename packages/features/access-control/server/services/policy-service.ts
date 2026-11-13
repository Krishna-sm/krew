import { rulesFromRows } from "@krew/contracts-access-control"
import { AuthenticationError } from "@krew/infra/errors"

import type { Actor } from "../dtos/actor"
import type { IAccessControlRepository } from "../repositories/access-control-repository"

export class PolicyService {
  constructor(private readonly repository: IAccessControlRepository) {}

  async loadActor(userId: string): Promise<Actor> {
    const stored = await this.repository.findActor(userId)
    if (!stored) {
      throw new AuthenticationError(
        "UNAUTHORIZED",
        "The session's user no longer exists or is archived",
        { userId }
      )
    }

    const identity = {
      userId,
      role: { id: stored.role.id, name: stored.role.name },
    }
    return stored.role.locked
      ? { ...identity, locked: true }
      : { ...identity, locked: false, rules: rulesFromRows(stored.rules) }
  }
}
