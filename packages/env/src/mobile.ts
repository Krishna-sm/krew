import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

type MobileRuntimeEnv = Record<
  "EXPO_PUBLIC_API_URL" | "EXPO_PUBLIC_STORYBOOK",
  string | undefined
>

export const createMobileEnv = (runtimeEnv: MobileRuntimeEnv) =>
  createEnv({
    clientPrefix: "EXPO_PUBLIC_",
    client: {
      EXPO_PUBLIC_API_URL: z.url(),
      EXPO_PUBLIC_STORYBOOK: z
        .enum(["true", "false"])
        .transform((value) => value === "true"),
    },
    runtimeEnv,
    emptyStringAsUndefined: true,
  })
