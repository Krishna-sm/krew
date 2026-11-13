/** @jsxImportSource react */
import { colors } from "@krew/ui-shared/tokens"
import { Heading, Text } from "@react-email/components"

import { EmailLayout } from "../layout"
import type { OtpCodeProps } from "../types"

export const otpCodeSubject = () => "Your Krew sign-in code"

export default function OtpCodeEmail({
  name,
  code,
  expiresInMinutes,
}: OtpCodeProps) {
  return (
    <EmailLayout preview={`${code} is your Krew sign-in code`}>
      <Heading
        as="h1"
        style={{ fontSize: 22, fontWeight: 600, margin: "0 0 12px" }}
      >
        Hi {name},
      </Heading>
      <Text style={{ fontSize: 15, lineHeight: "24px", margin: "0 0 20px" }}>
        Use this code to sign in to Krew:
      </Text>
      <Text
        style={{
          backgroundColor: colors["brand-soft"].light,
          borderRadius: 8,
          color: colors["brand-strong"].light,
          fontSize: 32,
          fontWeight: 700,
          letterSpacing: 8,
          margin: "0 0 20px",
          padding: "16px 0",
          textAlign: "center",
        }}
      >
        {code}
      </Text>
      <Text
        style={{
          color: colors["text-muted"].light,
          fontSize: 14,
          lineHeight: "22px",
          margin: 0,
        }}
      >
        It expires in {expiresInMinutes} minutes. If you didn&apos;t try to sign
        in, you can ignore this email.
      </Text>
    </EmailLayout>
  )
}

OtpCodeEmail.PreviewProps = {
  name: "Asha",
  code: "482913",
  expiresInMinutes: 10,
} satisfies OtpCodeProps
