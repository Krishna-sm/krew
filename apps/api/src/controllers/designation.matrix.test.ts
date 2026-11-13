import { designationResponseSchema } from "@krew/contracts-designation"
import { ROLE_IDS } from "@krew/db/schema"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createTestApp, type TestApp } from "../testing"

let t: TestApp

beforeAll(async () => {
  t = await createTestApp()
}, 30_000)

afterAll(async () => {
  await t.drop()
})

type Route =
  | "list"
  | "get"
  | "create"
  | "edit"
  | "transfer"
  | "archive"
  | "unarchive"
  | "delete"

const EVERY_ROUTE: Record<Route, number> = {
  list: 200,
  get: 200,
  create: 201,
  edit: 200,
  transfer: 200,
  archive: 200,
  unarchive: 200,
  delete: 200,
}

const VIEW_ONLY: Record<Route, number> = {
  ...EVERY_ROUTE,
  create: 403,
  edit: 403,
  transfer: 403,
  archive: 403,
  unarchive: 403,
  delete: 403,
}

const createDesignation = async (name: string) => {
  const res = await t.request(
    await t.signInSuperAdmin(),
    "POST",
    "/api/designations",
    { name }
  )
  return designationResponseSchema.parse(await res.json()).id
}

const createArchivedDesignation = async (name: string) => {
  const id = await createDesignation(name)
  await t.request(
    await t.signInSuperAdmin(),
    "POST",
    `/api/designations/${id}/archive`,
    { remark: "Archived for matrix" }
  )
  return id
}

const statusOfEveryRoute = async (
  cookie: string,
  userId: string,
  tag: string
): Promise<Record<Route, number>> => {
  const id = await createDesignation(`Matrix Desig ${tag}`)
  const empty = await createDesignation(`Empty Desig ${tag}`)
  const archived = await createArchivedDesignation(`Archived Desig ${tag}`)
  const toDelete = await createDesignation(`Delete Desig ${tag}`)
  const status = async (method: string, path: string, body?: unknown) =>
    (await t.request(cookie, method, `/api/designations${path}`, body)).status

  return {
    list: await status("GET", ""),
    get: await status("GET", `/${id}`),
    create: await status("POST", "", { name: `New Desig ${tag}` }),
    edit: await status("PATCH", `/${id}`, { description: `Edited ${tag}` }),
    transfer: await status("POST", "/transfer", {
      userIds: [userId],
      targetDesignationId: id,
    }),
    archive: await status("POST", `/${empty}/archive`, {
      remark: `Done ${tag}`,
    }),
    unarchive: await status("POST", `/${archived}/unarchive`),
    delete: await status("DELETE", `/${toDelete}`),
  }
}

describe("designation routes by seeded role", () => {
  it.each([
    ["super_admin", ROLE_IDS.superAdmin, "+919810000001", EVERY_ROUTE],
    ["admin", ROLE_IDS.admin, "+919810000002", EVERY_ROUTE],
    ["manager", ROLE_IDS.manager, "+919810000003", VIEW_ONLY],
    ["employee", ROLE_IDS.employee, "+919810000004", VIEW_ONLY],
  ])(
    "%s gets the statuses its rules allow",
    async (_, roleId, phoneNumber, expected) => {
      const { userId, cookie } = await t.userWithRole(roleId, phoneNumber)

      expect(
        await statusOfEveryRoute(cookie, userId, phoneNumber.slice(-2))
      ).toEqual(expected)
    }
  )

  it("answers a missing permission with FORBIDDEN and the permission name", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.employee, "+919810000099")

    const res = await t.request(cookie, "POST", "/api/designations", {
      name: "Forbidden Title",
    })

    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({
      code: "FORBIDDEN",
      message: "Missing permission: designations.create",
    })
  })
})
