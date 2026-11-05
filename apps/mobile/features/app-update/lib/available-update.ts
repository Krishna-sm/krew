import type { AppRelease } from "@krew/contracts-app-release"

export function availableUpdate(
  latest: AppRelease | null,
  installedBuild: string | null,
  dismissedBuild: number | null
): AppRelease | null {
  if (!latest || !installedBuild || !/^\d+$/.test(installedBuild)) return null
  if (latest.buildNumber <= Number(installedBuild)) return null
  if (dismissedBuild !== null && latest.buildNumber <= dismissedBuild) {
    return null
  }
  return latest
}
