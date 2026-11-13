import type { AppPlatform, AppRelease } from "@krew/contracts-app-release"

import type { ReleaseProvider } from "../providers/release-provider"

const CACHE_TTL_MS = 5 * 60_000

interface CachedRelease {
  release: AppRelease | null
  fetchedAt: number
}

export class AppReleaseService {
  private readonly cache = new Map<AppPlatform, CachedRelease>()

  constructor(
    private readonly provider: ReleaseProvider,
    private readonly now: () => number = Date.now
  ) {}

  async latestRelease(platform: AppPlatform): Promise<AppRelease | null> {
    const now = this.now()
    const cached = this.cache.get(platform)
    if (cached && now - cached.fetchedAt < CACHE_TTL_MS) return cached.release

    const release = await this.provider.latestRelease(platform)
    this.cache.set(platform, { release, fetchedAt: now })
    return release
  }
}
