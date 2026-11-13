"use client"

import { OTP_CODE_LENGTH, type PhoneSignInInput } from "@krew/contracts-auth"
import { COUNTRIES } from "@krew/infra/phoneNumber"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { CountryPicker } from "@krew/ui/components/country-picker"
import { Field } from "@krew/ui/components/field"
import { Input } from "@krew/ui/components/input"
import { Typography } from "@krew/ui/components/typography"
import { Controller, useForm, useWatch } from "react-hook-form"

import type { SendCodeResult } from "../lib/auth-gateway"
import { phoneFormResolver } from "../lib/forms"
import { SEND_FAILURE } from "../lib/messages"

export interface LoginScreenProps {
  defaultValues?: PhoneSignInInput
  onSendCode: (values: PhoneSignInInput) => Promise<SendCodeResult>
}

export function LoginScreen({
  defaultValues = { country: "IN", phone: "" },
  onSendCode,
}: LoginScreenProps) {
  const { t } = useT()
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
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Typography as="h1" variant="heading-20" color="text">
          {t("auth.signInTitle")}
        </Typography>
        <Typography as="p" variant="body-14" color="text-muted">
          {t("auth.signInSubtitle")}
        </Typography>
      </div>

      <Field invalid={Boolean(fieldError)}>
        <Field.Label>{t("auth.phone.label")}</Field.Label>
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
          {t("auth.phone.codeDescription", { count: OTP_CODE_LENGTH })}
        </Field.Description>
      </Field>

      <div className="flex flex-col gap-3">
        <Button
          type="submit"
          size="lg"
          loading={isSubmitting}
          className="w-full"
        >
          {t("common.actions.sendCode")}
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
  )
}
