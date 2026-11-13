"use client"

import { useT } from "@krew/locals/client"
import { Card } from "@krew/ui/components/card"
import { Typography } from "@krew/ui/components/typography"
import type { ReactNode } from "react"

import { Image } from "@/components/image"

export function AuthShell({ children }: { children: ReactNode }) {
  const { t } = useT()

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-12">
      <Image
        src="/brand/krew-icon.svg"
        alt="Krew"
        width={48}
        height={48}
        fit="contain"
        placeholder={null}
        priority
      />
      <Card padding="lg" className="w-full max-w-md sm:p-8">
        {children}
      </Card>
      <Typography
        as="p"
        variant="caption-12"
        color="text-muted"
        className="text-center"
      >
        {t("auth.troubleSigningIn")}
      </Typography>
    </main>
  )
}
