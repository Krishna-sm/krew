import type { AppPlatform, AppRelease } from "@krew/contracts-app-release"

export interface ReleaseProvider {
  latestRelease(platform: AppPlatform): Promise<AppRelease | null>
}

export const noReleaseProvider: ReleaseProvider = {
  latestRelease: async () => null,
}
