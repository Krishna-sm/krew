"use client"

import { OTP_CODE_LENGTH, type PhoneSignInInput } from "@krew/contracts-auth"
import { COUNTRIES } from "@krew/infra/phoneNumber"
import { Button, CountryPicker, Field, Input, Typography } from "@krew/ui"
import { Controller, useForm, useWatch } from "react-hook-form"
import type { SendCodeResult } from "../lib/auth-gateway"
import { phoneFormResolver } from "../lib/forms"
import { SEND_FAILURE } from "../lib/messages"
import { AuthShell } from "./auth-shell"

export interface LoginScreenProps {
  defaultValues?: PhoneSignInInput
  onSendCode: (values: PhoneSignInInput) => Promise<SendCodeResult>
}

export function LoginScreen({
  defaultValues = { country: "IN", phone: "" },
  onSendCode,
}: LoginScreenProps) {
  const form = useForm<PhoneSignInInput>({
    resolver: phoneFormResolver,
    defaultValues,
  })
  const { errors, isSubmitting, isSubmitted } = form.formState
  const country = useWatch({ control: form.control, name: "country" })
  const fieldError = errors.phone?.message ?? errors.country?.message

  const submit = form.handleSubmit(async (values) => {
    const result = await onSendCode(values)
    if (result !== "sent") {
      form.setError("root", { message: SEND_FAILURE[result] })
    }
  })

  return (
    <AuthShell>
      <form noValidate onSubmit={submit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Typography as="h1" variant="heading-20" color="text">
            Sign in to Krew
          </Typography>
          <Typography as="p" variant="body-14" color="text-muted">
            Use the mobile number registered with your company.
          </Typography>
        </div>

        <Field invalid={Boolean(fieldError)}>
          <Field.Label>Mobile number</Field.Label>
          <div className="flex gap-2">
            <Controller
              control={form.control}
              name="country"
              render={({ field }) => (
                <CountryPicker
                  id="login-country"
                  value={field.value}
                  onValueChange={(next) => {
                    field.onChange(next)
                    if (isSubmitted) void form.trigger("phone")
                  }}
                  formatTrigger="dial"
                  aria-label="Country code"
                  className="w-28 shrink-0"
                />
              )}
            />
            <Input
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              autoFocus
              placeholder={COUNTRIES[country].placeholder}
              wrapperClassName="flex-1"
              {...form.register("phone")}
            />
          </div>
          <Field.Error>{fieldError}</Field.Error>
          <Field.Description>
            We&apos;ll text you a {OTP_CODE_LENGTH}-digit code.
          </Field.Description>
        </Field>

        <div className="flex flex-col gap-3">
          <Button
            type="submit"
            size="lg"
            loading={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? "Sending code…" : "Send code"}
          </Button>
          {errors.root?.message ? (
            <Typography
              as="p"
              role="alert"
              variant="caption-12-medium"
              color="status-rejected"
            >
              {errors.root.message}
            </Typography>
          ) : null}
        </div>
      </form>
    </AuthShell>
  )
}
