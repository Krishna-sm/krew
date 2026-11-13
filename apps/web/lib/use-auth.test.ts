import { describe, expectTypeOf, it } from "vitest"

import { type Session } from "./use-auth"

describe("authClient", () => {
  it("types the session user's role id from the API's auth config", () => {
    expectTypeOf<Session["user"]["roleId"]>().toEqualTypeOf<
      string | null | undefined
    >()
  })
})
