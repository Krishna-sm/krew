import { expoClient } from "@better-auth/expo/client"
import type { Auth } from "@krew/feature-auth/server"
import {
  inferAdditionalFields,
  phoneNumberClient,
} from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"
import * as SecureStore from "expo-secure-store"

import { mobileEnv } from "../env"

export const authClient = createAuthClient({
  baseURL: mobileEnv.EXPO_PUBLIC_API_URL,
  plugins: [
    inferAdditionalFields<Auth>(),
    phoneNumberClient(),
    expoClient({
      scheme: "krew",
      storage: SecureStore,
    }),
  ],
})

export type Session = typeof authClient.$Infer.Session
