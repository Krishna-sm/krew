import { Toaster } from "@krew/ui/components/toast"
import type { ReactNode } from "react"

import { AuthShell } from "@/features/auth/components/auth-shell"
import { AuthFlowProvider } from "@/features/auth/context/auth-flow-context"

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthFlowProvider>
      <AuthShell>{children}</AuthShell>
      <Toaster />
    </AuthFlowProvider>
  )
}
