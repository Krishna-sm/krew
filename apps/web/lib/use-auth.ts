import type { Auth } from "@krew/feature-auth/server"
import {
  inferAdditionalFields,
  phoneNumberClient,
} from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  plugins: [inferAdditionalFields<Auth>(), phoneNumberClient()],
})

export type Session = typeof authClient.$Infer.Session
