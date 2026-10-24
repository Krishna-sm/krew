import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

export const mobileEnvSchema = {
  EXPO_PUBLIC_API_URL: z.url().default("http://localhost:3001"),
  EXPO_PUBLIC_STORYBOOK: z.enum(["true", "false"]).default("false"),
}

export const createMobileEnv = (
  runtimeEnv: Record<string, string | undefined> = process.env
) =>
  createEnv({
    clientPrefix: "EXPO_PUBLIC_",
    client: mobileEnvSchema,
    runtimeEnv,
    emptyStringAsUndefined: true,
  })

export const mobileEnv = createMobileEnv()
