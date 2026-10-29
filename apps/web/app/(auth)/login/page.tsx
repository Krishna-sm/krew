import { LoginView } from "@/features/auth/components/login-view"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sign in · Krew",
  description: "Sign in to Krew with your mobile number.",
}

export default function LoginPage() {
  return <LoginView />
}
