"use client"

import { OTP_CODE_LENGTH, type VerifyCodeInput } from "@krew/contracts-auth"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Icon } from "@krew/ui/components/icon"
import { InputOTPGroup, InputOTPSlot } from "@krew/ui/components/otp-input"
import { Typography } from "@krew/ui/components/typography"
import { useEffect, useRef, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { useSecondsLeft } from "../hooks/use-seconds-left"
import type { SendCodeResult, VerifyCodeResult } from "../lib/auth-gateway"
import { codeFormResolver } from "../lib/forms"
import { SEND_FAILURE, VERIFY_FAILURE } from "../lib/messages"

const RESEND_AFTER_MS = 120_000

const SLOTS = Array.from({ length: OTP_CODE_LENGTH }, (_, index) => index)

export interface VerifyOtpScreenProps {
  phoneNumber: string
  sentAt?: number
  onVerify: (code: string) => Promise<VerifyCodeResult>
  onResend: () => Promise<SendCodeResult>
  onChangeNumber: () => void
}

type Notice = { tone: "info" | "error"; text: string }

export function VerifyOtpScreen({
  phoneNumber,
  sentAt,
  onVerify,
  onResend,
  onChangeNumber,
}: VerifyOtpScreenProps) {
  const { t } = useT()
  const [mountTime] = useState(Date.now)
  const [resendAt, setResendAt] = useState<number | null>(null)
  const effectiveSentAt = resendAt ?? sentAt ?? mountTime

  const form = useForm<VerifyCodeInput>({
    resolver: codeFormResolver,
    defaultValues: { code: "" },
    reValidateMode: "onSubmit",
  })
  const { errors, isSubmitting } = form.formState
  const [signingIn, setSigningIn] = useState(false)
  const [locked, setLocked] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [focusRequest, setFocusRequest] = useState(0)
  const slotsRef = useRef<HTMLDivElement>(null)
  const pending = isSubmitting || signingIn

  useEffect(() => {
    if (focusRequest > 0) slotsRef.current?.querySelector("input")?.focus()
  }, [focusRequest])

  const submit = form.handleSubmit(async ({ code }) => {
    setNotice(null)
    const result = await onVerify(code)
    if (result === "verified") {
      setSigningIn(true)
      return
    }
    form.setValue("code", "")
    form.setError("code", { message: VERIFY_FAILURE[result] })
    if (result === "too-many-attempts") {
      setLocked(true)
      return
    }
    setFocusRequest((request) => request + 1)
  })

  const resend = async () => {
    const result = await onResend()
    if (result !== "sent") {
      setNotice({ tone: "error", text: SEND_FAILURE[result] })
      return
    }
    setLocked(false)
    form.reset({ code: "" })
    setNotice({ tone: "info", text: `We sent a new code to ${phoneNumber}.` })
    setResendAt(Date.now())
    setFocusRequest((request) => request + 1)
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-1">
        <Typography as="h1" variant="heading-20" color="text">
          {t("auth.otp.enterYourCode")}
        </Typography>
        <Typography as="p" variant="body-14" color="text-muted">
          {t("auth.otp.codeSentTo", { count: OTP_CODE_LENGTH })}
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap align-middle">
            <Typography as="span" variant="body-14-medium" color="text">
              {phoneNumber}
            </Typography>
            <Button
              variant="ghost"
              size="sm"
              onClick={onChangeNumber}
              disabled={pending}
              aria-label={t("auth.otp.editNumber")}
              className="size-8 px-0"
            >
              <Icon name="PencilSimple" size="sm" />
            </Button>
          </span>
        </Typography>
      </div>

      <Field
        invalid={Boolean(errors.code)}
        disabled={locked}
        readOnly={pending}
      >
        <Field.Label>{t("auth.otp.inputLabel")}</Field.Label>
        <Controller
          control={form.control}
          name="code"
          render={({ field }) => (
            <InputOTPGroup
              ref={slotsRef}
              length={OTP_CODE_LENGTH}
              value={field.value}
              onValueChange={(next) => {
                field.onChange(next)
                form.clearErrors("code")
              }}
              onComplete={() => void submit()}
              autoFocus
              className="justify-start"
            >
              {SLOTS.map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className="h-12 w-10 sm:h-14 sm:w-12"
                />
              ))}
            </InputOTPGroup>
          )}
        />
        <Field.Error announce>{errors.code?.message}</Field.Error>
      </Field>

      <div className="flex flex-col gap-3">
        <Button
          type="submit"
          size="lg"
          loading={pending}
          disabled={locked}
          className="w-full"
        >
          {signingIn
            ? "Signing you in…"
            : isSubmitting
              ? "Verifying…"
              : "Verify"}
        </Button>
        <ResendCode
          key={effectiveSentAt}
          sentAt={effectiveSentAt}
          onResend={resend}
        />
        {notice ? (
          <Typography
            as="p"
            role={notice.tone === "error" ? "alert" : "status"}
            variant="caption-12-medium"
            color={notice.tone === "error" ? "status-rejected" : "text-muted"}
            className="text-center"
          >
            {notice.text}
          </Typography>
        ) : null}
      </div>
    </form>
  )
}

function ResendCode({
  sentAt,
  onResend,
}: {
  sentAt: number
  onResend: () => Promise<void>
}) {
  const { t } = useT()
  const secondsLeft = useSecondsLeft(sentAt + RESEND_AFTER_MS)
  const [resending, setResending] = useState(false)

  if (secondsLeft > 0) {
    const formatted = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`
    return (
      <Typography
        as="p"
        variant="body-14"
        color="text-muted"
        className="text-center tabular-nums"
      >
        {t("auth.otp.resendIn", { time: formatted })}
      </Typography>
    )
  }

  return (
    <Button
      variant="ghost"
      loading={resending}
      className="self-center"
      onClick={async () => {
        setResending(true)
        await onResend()
        setResending(false)
      }}
    >
      {resending ? t("auth.otp.resending") : t("auth.otp.resendCode")}
    </Button>
  )
}
