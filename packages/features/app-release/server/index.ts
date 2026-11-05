import type { ReleaseProvider } from "./providers/release-provider"
import { AppReleaseService } from "./services/app-release-service"

export function createAppReleaseModule(provider: ReleaseProvider) {
  return {
    appReleases: new AppReleaseService(provider),
  }
}

export {
  FirebaseReleaseProvider,
  type FirebaseReleaseProviderOptions,
} from "./providers/firebase-release-provider"
export {
  noReleaseProvider,
  type ReleaseProvider,
} from "./providers/release-provider"
export type { AppReleaseService }
