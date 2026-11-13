import { departmentResponseSchema } from "@krew/contracts-department"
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
  | "getBySlug"
  | "members"
  | "designations"
  | "create"
  | "edit"
  | "transfer"
  | "archive"
  | "unarchive"
  | "delete"

const EVERY_ROUTE: Record<Route, number> = {
  list: 200,
  get: 200,
  getBySlug: 200,
  members: 200,
  designations: 200,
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

const createDepartment = async (code: string) => {
  const res = await t.request(
    await t.signInSuperAdmin(),
    "POST",
    "/api/departments",
    { name: `Matrix ${code}`, code }
  )
  return departmentResponseSchema.parse(await res.json()).id
}

const createArchivedDepartment = async (code: string) => {
  const id = await createDepartment(code)
  await t.request(
    await t.signInSuperAdmin(),
    "POST",
    `/api/departments/${id}/archive`,
    { remark: "Archived for the matrix" }
  )
  return id
}

const statusOfEveryRoute = async (
  cookie: string,
  userId: string,
  tag: string
): Promise<Record<Route, number>> => {
  const id = await createDepartment(`MX${tag}`)
  const empty = await createDepartment(`EM${tag}`)
  const archived = await createArchivedDepartment(`AR${tag}`)
  const toDelete = await createDepartment(`DL${tag}`)
  const status = async (method: string, path: string, body?: unknown) =>
    (await t.request(cookie, method, `/api/departments${path}`, body)).status

  return {
    list: await status("GET", ""),
    get: await status("GET", `/${id}`),
    getBySlug: await status("GET", `/slug/matrix-mx${tag.toLowerCase()}`),
    members: await status("GET", `/${id}/members`),
    designations: await status("GET", `/${id}/designations`),
    create: await status("POST", "", { name: `New ${tag}`, code: `NW${tag}` }),
    edit: await status("PATCH", `/${id}`, { description: `Edited ${tag}` }),
    transfer: await status("POST", "/transfer", {
      userIds: [userId],
      targetDepartmentId: id,
    }),
    archive: await status("POST", `/${empty}/archive`, {
      remark: `Done ${tag}`,
    }),
    unarchive: await status("POST", `/${archived}/unarchive`),
    delete: await status("DELETE", `/${toDelete}`),
  }
}

describe("department routes by seeded role", () => {
  it.each([
    ["super_admin", ROLE_IDS.superAdmin, "+919800000001", EVERY_ROUTE],
    ["admin", ROLE_IDS.admin, "+919800000002", EVERY_ROUTE],
    ["manager", ROLE_IDS.manager, "+919800000003", VIEW_ONLY],
    ["employee", ROLE_IDS.employee, "+919800000004", VIEW_ONLY],
  ])(
    "%s gets the statuses its rules allow",
    async (_, roleId, phoneNumber, expected) => {
      const { userId, cookie } = await t.userWithRole(roleId, phoneNumber)

      expect(
        await statusOfEveryRoute(cookie, userId, phoneNumber.slice(-2))
      ).toEqual(expected)
    }
  )

  it("lets super_admin through with zero role_policy rows", async () => {
    expect(
      await t.db.query.rolePolicy.findMany({
        where: (row, { eq }) => eq(row.roleId, ROLE_IDS.superAdmin),
      })
    ).toHaveLength(0)
  })

  it("answers a missing permission with FORBIDDEN and the permission name", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.employee, "+919800000099")

    const res = await t.request(cookie, "POST", "/api/departments", {
      name: "Nope",
      code: "NOPE",
    })

    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({
      code: "FORBIDDEN",
      message: "Missing permission: departments.create",
    })
  })
})
