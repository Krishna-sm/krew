"use client"

import { Image } from "@/components/image"
import { Card } from "@krew/ui/components/card"
import { Typography } from "@krew/ui/components/typography"
import type { ReactNode } from "react"

export function AuthShell({ children }: { children: ReactNode }) {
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
        Trouble signing in? Contact your HR team.
      </Typography>
    </main>
  )
}
