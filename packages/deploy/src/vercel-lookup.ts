import { z } from "zod"

export const VERCEL_PROJECTS = {
  VERCEL_API_PROJECT_ID: "krew-api",
  VERCEL_WEB_PROJECT_ID: "krew-web",
  VERCEL_STORYBOOK_PROJECT_ID: "krew-storybook",
} as const

const projectSchema = z.object({ id: z.string(), accountId: z.string() })
const teamsSchema = z.object({ teams: z.array(z.object({ id: z.string() })) })

export async function lookupVercelIds(
  token: string,
  fetchImpl: typeof fetch = fetch
): Promise<Map<string, string>> {
  const get = async (path: string, teamId?: string) => {
    const query = teamId ? `?${new URLSearchParams({ teamId })}` : ""
    const res = await fetchImpl(`https://api.vercel.com${path}${query}`, {
      headers: { authorization: `Bearer ${token}` },
    })
    if (res.status === 404) return undefined
    if (!res.ok) throw new Error(`vercel GET ${path} -> ${res.status}`)
    return res.json()
  }

  const teams = teamsSchema.parse(await get("/v2/teams")).teams
  const scopes = [undefined, ...teams.map((team) => team.id)]
  const ids = new Map<string, string>()
  for (const [key, name] of Object.entries(VERCEL_PROJECTS)) {
    for (const teamId of scopes) {
      const body = await get(`/v9/projects/${name}`, teamId)
      if (body === undefined) continue
      const project = projectSchema.parse(body)
      ids.set(key, project.id)
      ids.set("VERCEL_ORG_ID", teamId ?? project.accountId)
      break
    }
  }
  return ids
}
