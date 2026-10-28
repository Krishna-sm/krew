"use client"

import { authClient } from "@/lib/use-auth"
import { useRouter } from "next/navigation"
import { createAuthGateway } from "../lib/auth-gateway"
import { LoginFlow } from "./login-flow"

const gateway = createAuthGateway(authClient.phoneNumber)

export function Login() {
  const router = useRouter()
  return <LoginFlow gateway={gateway} onSignedIn={() => router.replace("/")} />
}
