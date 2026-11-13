import {
  FirebaseReleaseProvider,
  noReleaseProvider,
} from "@krew/feature-app-release/server"
import { describe, expect, it } from "vitest"

import { createReleaseProvider } from "./release-provider"

const serviceAccount = {
  clientEmail: "releases@krew-dev.iam.gserviceaccount.com",
  privateKey: "-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----\n",
}
const androidApp = {
  appId: "1:568847499876:android:cc50fcd19377211e5ed571",
  projectNumber: "568847499876",
}

describe("createReleaseProvider", () => {
  it.each([undefined, androidApp])(
    "serves no release without a service account, app ID %j",
    (FIREBASE_ANDROID_APP_ID) => {
      expect(
        createReleaseProvider({
          FIREBASE_SERVICE_ACCOUNT: undefined,
          FIREBASE_ANDROID_APP_ID,
        })
      ).toBe(noReleaseProvider)
    }
  )

  it("uses Firebase when both are set", () => {
    expect(
      createReleaseProvider({
        FIREBASE_SERVICE_ACCOUNT: serviceAccount,
        FIREBASE_ANDROID_APP_ID: androidApp,
      })
    ).toBeInstanceOf(FirebaseReleaseProvider)
  })

  it("throws when the service account has no app ID", () => {
    expect(() =>
      createReleaseProvider({
        FIREBASE_SERVICE_ACCOUNT: serviceAccount,
        FIREBASE_ANDROID_APP_ID: undefined,
      })
    ).toThrow(/FIREBASE_ANDROID_APP_ID/)
  })
})
