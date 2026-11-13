import { ROLE_IDS, user } from "@krew/db/schema"
import { DEFAULT_SUPER_ADMIN, seedSuperAdmin } from "@krew/db/seed/super-admin"
import { createTestDatabase } from "@krew/db/testing"
import {
  noReleaseProvider,
  type ReleaseProvider,
} from "@krew/feature-app-release/server"
import { createAuth } from "@krew/feature-auth/server"
import { createLogger } from "@krew/infra/o11y"

import { createApp } from "./app"
import { createServices } from "./services"

const ORIGIN = "http://localhost:3000"

export async function createTestApp({
  releaseProvider = noReleaseProvider,
}: { releaseProvider?: ReleaseProvider } = {}) {
  const testDb = await createTestDatabase()
  await seedSuperAdmin(testDb.db, DEFAULT_SUPER_ADMIN)
  const codes: string[] = []
  const app = createApp({
    corsOrigins: [ORIGIN],
    serviceVersion: "0.0.0-test",
    auth: createAuth(testDb.db, {
      secret: "test-secret-0123456789abcdef0123456789",
      baseURL: "http://localhost:3001",
      trustedOrigins: [ORIGIN],
      otpSender: { send: async ({ code }) => void codes.push(code) },
    }),
    services: createServices({ db: testDb.db, releaseProvider }),
    logger: createLogger("krew-api-test", "fatal"),
  })

  const postAuth = (path: string, body: unknown) =>
    app.request(`/api/auth${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: ORIGIN },
      body: JSON.stringify(body),
    })

  const signIn = async (phoneNumber: string) => {
    await postAuth("/phone-number/send-otp", { phoneNumber })
    const res = await postAuth("/phone-number/verify", {
      phoneNumber,
      code: codes.at(-1),
    })
    if (res.status !== 200) {
      throw new Error(`Sign-in for ${phoneNumber} returned ${res.status}`)
    }
    return res.headers.getSetCookie().join("; ")
  }

  const addUser = async (roleId: string, phoneNumber: string) => {
    const [row] = await testDb.db
      .insert(user)
      .values({
        name: `User ${phoneNumber}`,
        email: `${phoneNumber.slice(1)}@krew.test`,
        phoneNumber,
        roleId,
      })
      .returning({ id: user.id })
    if (!row) throw new Error(`Inserting user ${phoneNumber} returned no row`)
    return row.id
  }

  const superAdmin = await testDb.db.query.user.findFirst({
    where: (row, { eq }) => eq(row.roleId, ROLE_IDS.superAdmin),
  })
  if (!superAdmin) throw new Error("Seeding left no super admin")

  const userWithRole = async (roleId: string, phoneNumber: string) => {
    const userId =
      roleId === ROLE_IDS.superAdmin
        ? superAdmin.id
        : await addUser(roleId, phoneNumber)
    const cookie = await signIn(
      roleId === ROLE_IDS.superAdmin ? superAdmin.phoneNumber : phoneNumber
    )
    return { userId, cookie }
  }

  const request = (
    cookie: string,
    method: string,
    path: string,
    body?: unknown
  ) =>
    app.request(path, {
      method,
      headers: {
        cookie,
        ...(body !== undefined && { "content-type": "application/json" }),
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    })

  return {
    app,
    db: testDb.db,
    superAdmin,
    signIn,
    signInSuperAdmin: () => signIn(DEFAULT_SUPER_ADMIN.phoneNumber),
    addUser,
    userWithRole,
    request,
    drop: testDb.drop,
  }
}

export type TestApp = Awaited<ReturnType<typeof createTestApp>>
