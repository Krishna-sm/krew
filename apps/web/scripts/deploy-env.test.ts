import { describe, expect, it } from "vitest"

import { webDeployEnv } from "./deploy-env"

const preview = {
  API_INTERNAL_URL: "https://krew-api-pr-7.vercel.app",
  NEXT_PUBLIC_APP_URL: "https://krew-web-pr-7.vercel.app",
  NEXT_PUBLIC_API_URL: "https://krew-api-pr-7.vercel.app",
  LOG_LEVEL: "debug",
  OTEL_SAMPLING_RATE: "1",
  OTEL_SERVICE_VERSION: "abc123",
}

const production = {
  ...preview,
  API_INTERNAL_URL: "https://krew-api.vercel.app",
  NEXT_PUBLIC_APP_URL: "https://krew-web.vercel.app",
  NEXT_PUBLIC_API_URL: "https://krew-api.vercel.app",
}

describe("webDeployEnv", () => {
  it("returns the runtime env and the API host a preview must be built with", () => {
    expect(webDeployEnv(preview, { pr: "7" })).toEqual({
      runtime: {
        NODE_ENV: "production",
        API_INTERNAL_URL: "https://krew-api-pr-7.vercel.app",
        LOG_LEVEL: "debug",
        OTEL_SAMPLING_RATE: "1",
        OTEL_SERVICE_VERSION: "abc123",
      },
      hosts: {
        present: "krew-api-pr-7.vercel.app",
        absent: "krew-api.vercel.app",
      },
    })
  })

  it("expects production to be built with the production API and no preview API", () => {
    expect(webDeployEnv(production, { prod: true }).hosts).toEqual({
      present: "krew-api.vercel.app",
      absent: "krew-api-pr-",
    })
  })

  it("fails before deploy when NEXT_PUBLIC_API_URL is not a url", () => {
    expect(() =>
      webDeployEnv(
        { ...preview, NEXT_PUBLIC_API_URL: "krew-api-pr-7" },
        { pr: "7" }
      )
    ).toThrow("Invalid environment variables")
  })

  it("refuses a preview that points at the production API", () => {
    expect(() =>
      webDeployEnv(
        { ...preview, NEXT_PUBLIC_API_URL: "https://krew-api.vercel.app" },
        { pr: "7" }
      )
    ).toThrow(
      "NEXT_PUBLIC_API_URL is https://krew-api.vercel.app, expected https://krew-api-pr-7.vercel.app"
    )
  })

  it("refuses a preview whose server calls another PR's API", () => {
    expect(() =>
      webDeployEnv(
        { ...preview, API_INTERNAL_URL: "https://krew-api-pr-8.vercel.app" },
        { pr: "7" }
      )
    ).toThrow("API_INTERNAL_URL is https://krew-api-pr-8.vercel.app")
  })

  it("fails when the runtime log level is invalid", () => {
    expect(() =>
      webDeployEnv({ ...preview, LOG_LEVEL: "loud" }, { pr: "7" })
    ).toThrow("Invalid environment variables")
  })
})
