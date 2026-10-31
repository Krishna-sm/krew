export interface OtpCodeProps {
  name: string
  code: string
  expiresInMinutes: number
}

export interface EmailTemplateProps {
  "otp-code": OtpCodeProps
}

export type EmailTemplateName = keyof EmailTemplateProps

export type EmailMessage<Name extends EmailTemplateName = EmailTemplateName> = {
  [N in Name]: { to: string; template: N; props: EmailTemplateProps[N] }
}[Name]

export interface EmailSender {
  send: <Name extends EmailTemplateName>(
    message: EmailMessage<Name>
  ) => Promise<void>
}
