import { render, toPlainText } from "@react-email/components"
import type { ReactElement } from "react"

import OtpCodeEmail, { otpCodeSubject } from "./templates/otp-code"
import type { EmailTemplateName, EmailTemplateProps } from "./types"

interface EmailTemplate<Props> {
  subject: (props: Props) => string
  Component: (props: Props) => ReactElement
}

const templates: {
  [Name in EmailTemplateName]: EmailTemplate<EmailTemplateProps[Name]>
} = {
  "otp-code": { subject: otpCodeSubject, Component: OtpCodeEmail },
}

export async function renderEmail<Name extends EmailTemplateName>(
  template: Name,
  props: EmailTemplateProps[Name]
) {
  const { subject, Component } = templates[template]
  const html = await render(Component(props))
  return { subject: subject(props), html, text: toPlainText(html) }
}
