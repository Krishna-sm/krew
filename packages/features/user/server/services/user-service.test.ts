import { NotFoundError } from "@krew/infra/errors"
import { describe, expect, it } from "vitest"
import type { UserProfile } from "../dtos/user"
import type { IUserRepository } from "../repositories/user-repository"
import { UserService } from "./user-service"

const profile: UserProfile = {
  id: "8c1f1f7e-6c1a-4e5b-9a43-3f0d2b1f4e10",
  name: "Asha Rao",
  email: "asha@krew.test",
  phoneNumber: "+919876543210",
  role: "employee",
}

const repository = (rows: UserProfile[]): IUserRepository => ({
  findProfileById: async (id) => rows.find((row) => row.id === id) ?? null,
})

describe("UserService.getProfile", () => {
  it("returns the profile the repository finds", async () => {
    const service = new UserService(repository([profile]))

    expect(await service.getProfile(profile.id)).toEqual(profile)
  })

  it("throws USER_NOT_FOUND for a missing or archived user", async () => {
    const service = new UserService(repository([]))

    const error = await service.getProfile(profile.id).catch((e) => e)
    expect(error).toBeInstanceOf(NotFoundError)
    expect(error).toMatchObject({ code: "USER_NOT_FOUND" })
  })
})
