import { NotFoundError } from "@krew/infra/errors"
import type { UserProfile } from "../dtos/user"
import type { IUserRepository } from "../repositories/user-repository"

export class UserService {
  constructor(private readonly users: IUserRepository) {}

  async getProfile(userId: string): Promise<UserProfile> {
    const profile = await this.users.findProfileById(userId)
    if (!profile) {
      throw new NotFoundError("USER_NOT_FOUND", "User not found", { userId })
    }
    return profile
  }
}
