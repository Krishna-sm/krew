import { describe, expectTypeOf, it } from "vitest"
import { authClient, authSession, type Session } from "./use-auth"

describe("authClient", () => {
  it("types the session user's role from the API's auth config", () => {
    expectTypeOf<Session["user"]["role"]>().toEqualTypeOf<
      "super_admin" | "admin" | "manager" | "employee" | null | undefined
    >()
  })

  it("exposes phone OTP sign-in", () => {
    expectTypeOf(authClient.phoneNumber.sendOtp).toBeFunction()
    expectTypeOf(authClient.phoneNumber.verify).toBeFunction()
  })

  it("exposes authSession and signOut", () => {
    expectTypeOf(authSession).toBeFunction()
    expectTypeOf(authClient.signOut).toBeFunction()
  })
})
