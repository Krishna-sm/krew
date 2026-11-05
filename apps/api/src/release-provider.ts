import type { ApiEnv } from "@krew/env/api"
import {
  FirebaseReleaseProvider,
  noReleaseProvider,
  type ReleaseProvider,
} from "@krew/feature-app-release/server"

export function createReleaseProvider(
  env: Pick<ApiEnv, "FIREBASE_SERVICE_ACCOUNT" | "FIREBASE_ANDROID_APP_ID">
): ReleaseProvider {
  const serviceAccount = env.FIREBASE_SERVICE_ACCOUNT
  const androidApp = env.FIREBASE_ANDROID_APP_ID
  if (!serviceAccount) return noReleaseProvider
  if (!androidApp) {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT is set but FIREBASE_ANDROID_APP_ID is not: set both to serve app releases, or neither"
    )
  }
  return new FirebaseReleaseProvider({
    serviceAccount,
    projectNumber: androidApp.projectNumber,
    appIds: { android: androidApp.appId },
  })
}
