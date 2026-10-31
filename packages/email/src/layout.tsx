/** @jsxImportSource react */
import { colors, fonts } from "@krew/ui-shared/tokens"
import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components"
import type { ReactNode } from "react"

export function EmailLayout({
  preview,
  children,
}: {
  preview: string
  children: ReactNode
}) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: colors.bg.light,
          color: colors.text.light,
          fontFamily: fonts.web.sans,
          margin: 0,
          padding: "32px 16px",
        }}
      >
        <Container
          style={{
            backgroundColor: colors.surface.light,
            border: `1px solid ${colors.border.light}`,
            borderRadius: 12,
            maxWidth: 480,
            padding: 32,
          }}
        >
          <Text
            style={{
              color: colors["brand-strong"].light,
              fontSize: 20,
              fontWeight: 700,
              margin: "0 0 24px",
            }}
          >
            krew
          </Text>
          <Section>{children}</Section>
          <Hr
            style={{ borderColor: colors.border.light, margin: "32px 0 16px" }}
          />
          <Text
            style={{
              color: colors["text-muted"].light,
              fontSize: 12,
              margin: 0,
            }}
          >
            You received this because your company uses Krew.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}
