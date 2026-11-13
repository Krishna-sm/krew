import { createInterface } from "node:readline/promises"

import { z } from "zod"

const TARGET_URL_VAR = {
  local: "DATABASE_URL",
  prod: "PROD_DATABASE_URL",
} as const

type Target = keyof typeof TARGET_URL_VAR

export const parseTarget = (value: string | undefined): Target =>
  z.enum(["local", "prod"]).default("local").parse(value)

export const resolveTargetUrl = (
  target: Target,
  env: Record<string, string | undefined>
) => {
  const variable = TARGET_URL_VAR[target]
  const value = env[variable]
  if (!value) {
    throw new Error(
      `--target ${target} reads ${variable}, which is not set in .env`
    )
  }
  const url = new URL(value)
  return { url: value, label: `${target} (${url.host}${url.pathname})` }
}

export const confirmProd = async (
  target: Target,
  label: string,
  yes: boolean
) => {
  if (target !== "prod" || yes) return
  if (!process.stdin.isTTY) {
    throw new Error(
      `refusing to touch ${label} without --yes in a non-interactive shell`
    )
  }
  const prompt = createInterface({
    input: process.stdin,
    output: process.stdout,
  })
  const answer = await prompt.question(`Connect read-only to ${label}? [y/N] `)
  prompt.close()
  if (answer.trim().toLowerCase() !== "y") throw new Error("cancelled")
}
