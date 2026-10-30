import type { UserProfile } from "../dtos/user"

export interface IUserRepository {
  findProfileById(id: string): Promise<UserProfile | null>
}
