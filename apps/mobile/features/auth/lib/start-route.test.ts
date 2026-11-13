import { describe, expect, it } from "vitest"

import { startRoute } from "./start-route"

const stored = { user: { id: "u1" }, session: { id: "s1" } }

describe("startRoute", () => {
  it.each([
    [
      "a signed-in user's stored session, before the server answers",
      { data: stored, isPending: true },
      true,
      "/(main)/home",
    ],
    [
      "a stored session the server could not check (offline, 5xx, timeout)",
      { data: stored, isPending: false },
      true,
      "/(main)/home",
    ],
    [
      "a signed-in user who never finished onboarding on this read",
      { data: stored, isPending: false },
      null,
      "/(main)/home",
    ],
    [
      "no stored session yet and the check still running",
      { data: null, isPending: true },
      true,
      null,
    ],
    [
      "a signed-out user while the onboarding flag is being read",
      { data: null, isPending: false },
      null,
      null,
    ],
    [
      "a signed-out user who finished onboarding, or a 401",
      { data: null, isPending: false },
      true,
      "/login",
    ],
    [
      "a signed-out user on first run",
      { data: null, isPending: false },
      false,
      "/onboarding",
    ],
  ])("%s", (_, session, onboarded, expected) => {
    expect(startRoute(session, onboarded)).toBe(expected)
  })
})
