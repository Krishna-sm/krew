import { describe, expectTypeOf, it } from "vitest"
import { authClient, authSession, type Session } from "./use-auth"

describe("authClient", () => {
  it("types the session user's role id from the API's auth config", () => {
    expectTypeOf<Session["user"]["roleId"]>().toEqualTypeOf<
      string | null | undefined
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
