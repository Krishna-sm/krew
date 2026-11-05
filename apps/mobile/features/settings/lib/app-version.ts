export function formatAppVersion(
  version: string | null,
  buildNumber: string | null
): string | null {
  if (!version) return null
  return buildNumber ? `v${version} (${buildNumber})` : `v${version}`
}
