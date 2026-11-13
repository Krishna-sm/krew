import type { AppRelease } from "@krew/contracts-app-release"
import { describe, expect, it } from "vitest"

import { availableUpdate } from "./available-update"

const latest: AppRelease = {
  version: "1.3.0",
  buildNumber: 43,
  updateUrl: "https://appdistribution.firebase.google.com/testerapps/abc",
}

describe("availableUpdate", () => {
  it.each([
    ["a newer build is out", latest, "42", null, latest],
    ["a newer build than the dismissed one is out", latest, "41", 42, latest],
    ["there is no release", null, "42", null, null],
    ["the installed build is the latest", latest, "43", null, null],
    ["the installed build is newer", latest, "44", null, null],
    ["the latest build was dismissed", latest, "42", 43, null],
    ["the installed build is unknown", latest, null, null, null],
    ["the installed build is not a number", latest, "1.0", null, null],
  ])("when %s", (_, release, installed, dismissed, expected) => {
    expect(availableUpdate(release, installed, dismissed)).toEqual(expected)
  })
})
