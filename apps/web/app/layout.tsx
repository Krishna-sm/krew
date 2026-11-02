import { locales } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import type { Metadata } from "next"
import type React from "react"
import "./globals.css"
import { Providers } from "./providers"

export const metadata: Metadata = {
  title: "Krew",
  description: "Internal team operating system",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang={locales[0]}>
      <body className="antialiased bg-bg">
        <Providers>
          <LocalsProvider>{children}</LocalsProvider>
        </Providers>
      </body>
    </html>
  )
}
