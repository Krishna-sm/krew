# @krew/email

Transactional email for the API: [React Email](https://react.email) templates, sent by [Nodemailer](https://nodemailer.com) over SMTP (Gmail today).

| Import             | What it gives you                                                            |
| :----------------- | :--------------------------------------------------------------------------- |
| `@krew/email`      | Types only: `EmailSender`, `EmailMessage`                                    |
| `@krew/email/smtp` | `createSmtpEmailSender(config)`, the Nodemailer adapter behind `EmailSender` |

Features depend on the `EmailSender` type and get a sender injected, so their tests pass a fake. Only the composition root (`apps/api/src/auth.ts`) imports `@krew/email/smtp`.

```ts
await emailSender.send({
  to: "asha@example.com",
  template: "otp-code",
  props: { name: "Asha", code: "482913", expiresInMinutes: 10 },
})
```

`props` is typed by `template`. A failed send throws `DomainError` with code `EMAIL_SEND_FAILED`; the SMTP error stays inside the adapter.

## Templates

| Template   | Props                              | Sent by                                        |
| :--------- | :--------------------------------- | :--------------------------------------------- |
| `otp-code` | `name`, `code`, `expiresInMinutes` | `createEmailOtpSender` in `@krew/feature-auth` |

Every template renders an HTML and a plain-text part. Colors come from `@krew/ui-shared/tokens`.

### Add a template

1. Add its props to `EmailTemplateProps` in `src/types.ts`.
2. Add `src/templates/<name>.tsx`: a default-exported component wrapped in `EmailLayout`, a `<name>Subject` function, and `PreviewProps`. Keep the `/** @jsxImportSource react */` line at the top: the API compiles with Hono's JSX, and the pragma keeps templates on React's.
3. Register it in `src/templates.ts`. The registry is typed against `EmailTemplateProps`, so a missing entry fails `typecheck`.
4. Add a render test next to `src/templates.test.ts`.

### Preview

```sh
bun run --cwd packages/email preview   # http://localhost:3030
```

## Gmail setup

1. Turn on 2-Step Verification for the sending Google account.
2. Create an App Password at https://myaccount.google.com/apppasswords.
3. Set the API env (see `.env.example` and [apps/api/README.md](../../apps/api/README.md)):

```sh
OTP_CHANNEL=email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465            # 465 uses TLS from the start; any other port upgrades with STARTTLS
SMTP_USER=you@gmail.com
SMTP_PASS=the-app-password
EMAIL_FROM="Krew <you@gmail.com>"
```

`EMAIL_FROM` must be the Gmail address or one of its verified aliases. Gmail allows about 500 recipients a day on a personal account and 2,000 on Google Workspace.
