import { AuthShell } from "@/features/auth/components/auth-shell"
import { AuthFlowProvider } from "@/features/auth/context/auth-flow-context"
import type { ReactNode } from "react"

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthFlowProvider>
      <AuthShell>{children}</AuthShell>
    </AuthFlowProvider>
  )
}
