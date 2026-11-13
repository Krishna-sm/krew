import { describe, expect, it } from "vitest"

import { lookupVercelIds } from "./vercel-lookup"

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status })

describe("lookupVercelIds", () => {
  it("finds each project in the team that owns it and uses that team as the org", async () => {
    const calls: string[] = []
    const fetchImpl = (async (input: string | URL | Request) => {
      const url = String(input)
      calls.push(url)
      if (url.includes("/v2/teams")) return json({ teams: [{ id: "team_1" }] })
      if (!url.includes("teamId=team_1")) return json({}, 404)
      const name = /projects\/([^?]+)/.exec(url)![1]
      return json({ id: `prj_${name}`, accountId: "team_1" })
    }) as typeof fetch

    const ids = await lookupVercelIds("token", fetchImpl)
    expect(Object.fromEntries(ids)).toEqual({
      VERCEL_API_PROJECT_ID: "prj_krew-api",
      VERCEL_WEB_PROJECT_ID: "prj_krew-web",
      VERCEL_STORYBOOK_PROJECT_ID: "prj_krew-storybook",
      VERCEL_ORG_ID: "team_1",
    })
  })

  it("uses the account id for a personal project", async () => {
    const fetchImpl = (async (input: string | URL | Request) =>
      String(input).includes("/v2/teams")
        ? json({ teams: [] })
        : json({ id: "prj", accountId: "user_1" })) as typeof fetch

    const ids = await lookupVercelIds("token", fetchImpl)
    expect(ids.get("VERCEL_ORG_ID")).toBe("user_1")
  })

  it("fails on an auth error instead of reporting nothing found", async () => {
    const fetchImpl = (async () => json({}, 403)) as typeof fetch
    await expect(lookupVercelIds("bad", fetchImpl)).rejects.toThrow("403")
  })
})
