export type StartRoute = "/(main)/home" | "/login" | "/onboarding"

export interface StartSession {
  data: unknown
  isPending: boolean
}

export function startRoute(
  session: StartSession,
  onboarded: boolean | null
): StartRoute | null {
  if (session.data) return "/(main)/home"
  if (session.isPending || onboarded === null) return null
  return onboarded ? "/login" : "/onboarding"
}
