import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { appPaths, plan, readWorkspaces, type Event } from "./changes"

const workspaces = readWorkspaces(join(import.meta.dirname, "../../.."))
const paths = {
  api: appPaths(workspaces, "api"),
  web: appPaths(workspaces, "web"),
  storybook: appPaths(workspaces, "storybook"),
}

const pr = (
  action: string,
  labels: string[],
  extra: Partial<Extract<Event, { name: "pull_request" }>> = {}
): Event => ({
  name: "pull_request",
  action,
  label: null,
  labels,
  open: true,
  draft: false,
  sameRepo: true,
  ...extra,
})

describe("appPaths", () => {
  it("follows workspace dependencies, not a hand-kept list", () => {
    expect(paths.api).toContain("packages/features/department/")
    expect(paths.web).toContain("apps/api/")
    expect(paths.storybook).toContain("packages/locals/")
    expect(paths.api).not.toContain("packages/ui/")
  })

  it("adds the shared files and the app's own deploy workflow", () => {
    expect(paths.web).toEqual(
      expect.arrayContaining([
        "bun.lock",
        ".github/actions/",
        ".github/workflows/ci.yml",
        ".github/workflows/test.yml",
        ".github/workflows/deploy-web.yml",
      ])
    )
    expect(paths.web).not.toContain(".github/workflows/deploy-api.yml")
  })
})

describe("plan", () => {
  it("deploys each changed app to production on a push", () => {
    const result = plan({ name: "push" }, ["apps/web/app/page.tsx"], paths)
    expect(result.deploy).toEqual({
      api: null,
      web: "production",
      storybook: null,
    })
    expect(result).toMatchObject({ verify: true, code: true, tests: true })
  })

  it("runs verify once per PR push, and deploys only labeled apps", () => {
    const result = plan(
      pr("synchronize", ["Preview:ui"]),
      ["packages/ui/src/components/button/button.tsx"],
      paths
    )
    expect(result).toEqual({
      verify: true,
      code: true,
      tests: true,
      storybookTests: true,
      deploy: { api: null, web: null, storybook: "preview" },
    })
  })

  it("deploys the API preview with a web preview even when no API file changed", () => {
    const result = plan(
      pr("synchronize", ["Preview:web"]),
      ["apps/web/app/page.tsx"],
      paths
    )
    expect(result.deploy).toEqual({
      api: "preview",
      web: "preview",
      storybook: null,
    })
  })

  it("redeploys only the app whose label was added", () => {
    const files = ["packages/ui/src/index.ts", "apps/web/app/page.tsx"]
    const result = plan(
      pr("labeled", ["Preview:ui", "Preview:web"], { label: "Preview:ui" }),
      files,
      paths
    )
    expect(result.deploy).toEqual({
      api: null,
      web: null,
      storybook: "preview",
    })
  })

  it("does nothing for a non-preview label, a close or an unlabel", () => {
    const files = ["apps/web/app/page.tsx"]
    for (const event of [
      pr("labeled", ["bug", "Preview:web"], { label: "bug" }),
      pr("closed", ["Preview:web"], { open: false }),
      pr("unlabeled", [], { label: "Preview:web" }),
    ])
      expect(plan(event, files, paths)).toEqual({
        verify: false,
        code: false,
        tests: false,
        storybookTests: false,
        deploy: { api: null, web: null, storybook: null },
      })
  })

  it("skips drafts completely to save minutes, and still verifies forks without deploying", () => {
    const files = ["apps/web/app/page.tsx"]
    expect(
      plan(pr("synchronize", ["Preview:web"], { draft: true }), files, paths)
    ).toEqual({
      verify: false,
      code: false,
      tests: false,
      storybookTests: false,
      deploy: { api: null, web: null, storybook: null },
    })

    const fork = plan(
      pr("synchronize", ["Preview:web"], { sameRepo: false }),
      files,
      paths
    )
    expect(fork.verify).toBe(true)
    expect(fork.tests).toBe(true)
    expect(fork.deploy).toEqual({ api: null, web: null, storybook: null })
  })

  it("verifies and deploys a PR marked ready for review", () => {
    const files = ["packages/ui/src/index.ts", "apps/web/app/page.tsx"]
    expect(plan(pr("ready_for_review", []), files, paths)).toEqual({
      verify: true,
      code: true,
      tests: true,
      storybookTests: true,
      deploy: { api: null, web: null, storybook: null },
    })
    expect(
      plan(pr("ready_for_review", ["Preview:ui", "Preview:web"]), files, paths)
    ).toEqual({
      verify: true,
      code: true,
      tests: true,
      storybookTests: true,
      deploy: { api: "preview", web: "preview", storybook: "preview" },
    })
  })

  it("deploys nothing for a README change inside an app", () => {
    expect(
      plan({ name: "push" }, ["apps/web/README.md"], paths).deploy
    ).toEqual({ api: null, web: null, storybook: null })
  })

  it("marks a docs-only change so verify can skip tests and build", () => {
    expect(
      plan(pr("synchronize", []), ["docs/design.md", "README.md"], paths)
    ).toMatchObject({
      verify: true,
      code: false,
      tests: false,
      storybookTests: false,
    })
    for (const file of ["docs/components.md", "docs/brand/logo.svg"])
      expect(plan(pr("synchronize", []), [file], paths).code).toBe(true)
  })

  it("skips non-storybook tests when only stories or storybook files change", () => {
    expect(
      plan(
        pr("synchronize", []),
        ["apps/web/features/auth/components/x.stories.tsx"],
        paths
      )
    ).toMatchObject({
      verify: true,
      code: true,
      tests: false,
      storybookTests: true,
    })
    expect(
      plan(pr("synchronize", []), ["apps/api/src/app.ts"], paths)
    ).toMatchObject({
      verify: true,
      code: true,
      tests: true,
      storybookTests: false,
    })
  })
})
