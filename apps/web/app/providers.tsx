"use client"

import { Toaster } from "@krew/ui/components/toast"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import * as React from "react"

import { ThemeServerSync } from "@/components/theme-server-sync"
import { ThemeProvider } from "@/lib/theme"

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  )

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeServerSync />
        {children}
        <Toaster position="top-right" />
      </QueryClientProvider>
    </ThemeProvider>
  )
}
