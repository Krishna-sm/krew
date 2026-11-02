import { createWebEnv } from "@krew/env/web"

const env =
  typeof process !== "undefined"
    ? process.env
    : {
        API_INTERNAL_URL: "http://localhost:3001",
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
        NEXT_PUBLIC_API_URL: "http://localhost:3001",
        NEXT_PUBLIC_IMAGE_HOST: undefined,
      }

export const webEnv = createWebEnv({
  API_INTERNAL_URL: env.API_INTERNAL_URL,
  NEXT_PUBLIC_APP_URL: env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_API_URL: env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_IMAGE_HOST: env.NEXT_PUBLIC_IMAGE_HOST,
})
