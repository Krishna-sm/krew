import { OTP_CODE_LENGTH } from "@krew/contracts-auth"
import { useT } from "@krew/locals/client"
import { Alert } from "@krew/ui-native/components/alert"
import { Button } from "@krew/ui-native/components/button"
import { Field } from "@krew/ui-native/components/field"
import { Icon } from "@krew/ui-native/components/icon"
import {
  InputOTPGroup,
  type InputOTPGroupHandle,
  InputOTPSlot,
} from "@krew/ui-native/components/otp-input"
import { Typography } from "@krew/ui-native/components/typography"
import * as React from "react"
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useResendCountdown } from "../hooks/use-resend-countdown"
import type { VerifyOtpScreenProps } from "../types"

export function VerifyOtpScreen({
  phoneNumber,
  codeLength = OTP_CODE_LENGTH,
  loading = false,
  errorMessage = null,
  attemptsLeft,
  rateLimited = false,
  onRateLimitDismiss,
  onVerify,
  onResend,
  onChangeNumber,
}: VerifyOtpScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const [code, setCode] = React.useState("")
  const [localError, setLocalError] = React.useState<string | null>(null)
  const [isKeyboardVisible, setIsKeyboardVisible] = React.useState(false)
  const [localRateLimited, setLocalRateLimited] = React.useState(false)
  const otpInputRef = React.useRef<InputOTPGroupHandle | null>(null)
  const { formattedTime, isExpired, reset } = useResendCountdown(120)

  React.useEffect(() => {
    if (rateLimited) {
      otpInputRef.current?.blur()
      Keyboard.dismiss()
    }
  }, [rateLimited])

  React.useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setIsKeyboardVisible(true)
    )
    const hide = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setIsKeyboardVisible(false)
    )

    return () => {
      show.remove()
      hide.remove()
    }
  }, [])

  const isLockedOut = attemptsLeft !== undefined && attemptsLeft <= 0
  const activeError = errorMessage ?? localError
  const isAlertOpen = Boolean(rateLimited || localRateLimited)

  const handleDismissAlert = () => {
    setLocalRateLimited(false)
    onRateLimitDismiss?.()
  }

  const handleVerify = async (codeToVerify: string) => {
    if (codeToVerify.length !== codeLength || loading || isLockedOut) return
    otpInputRef.current?.blur()
    Keyboard.dismiss()
    setLocalError(null)
    const result = await onVerify(codeToVerify)
    if (result === "too-many-attempts") {
      otpInputRef.current?.blur()
      Keyboard.dismiss()
      setLocalRateLimited(true)
    }
  }

  const handleResend = async () => {
    if (!isExpired || loading || isLockedOut) return
    otpInputRef.current?.blur()
    Keyboard.dismiss()
    setCode("")
    setLocalError(null)
    const result = await onResend()
    if (result === "rate-limited") {
      otpInputRef.current?.blur()
      Keyboard.dismiss()
      setLocalRateLimited(true)
    } else {
      reset(120)
    }
  }

  const handleCodeChange = (val: string) => {
    setCode(val)
    if (activeError) setLocalError(null)
  }

  const slots = Array.from({ length: codeLength }, (_, i) => i)

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View
        testID="verify-otp-screen"
        className="flex-1 bg-bg"
        style={{
          paddingTop: insets.top + 8,
          paddingBottom: isKeyboardVisible ? 12 : insets.bottom + 16,
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <ScrollView
            className="flex-1 px-5"
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            <View className="flex-row items-center">
              <Button
                variant="ghost"
                size="sm"
                onPress={onChangeNumber}
                accessibilityLabel="Go back to mobile number"
                className="h-11 w-11 -ml-3 items-center justify-center p-0"
              >
                <Icon name="ChevronLeft" size="md" color="text" />
              </Button>
            </View>

            <View className="mt-6 gap-2">
              <Typography variant="display-28" color="text">
                {t("auth.otp.verifyPhone")}
              </Typography>
              <View className="flex-row flex-wrap items-center gap-1.5">
                <Typography variant="body-14" color="text-muted">
                  {t("auth.otp.sentTo")}
                </Typography>
                <Typography variant="body-14-medium" color="text">
                  {phoneNumber}
                </Typography>
                <Button
                  variant="ghost"
                  size="sm"
                  onPress={onChangeNumber}
                  accessibilityLabel="Edit phone number"
                  className="h-7 w-7 min-h-0 items-center justify-center p-0"
                >
                  <Icon name="PencilSimple" size="sm" color="brand-text" />
                </Button>
              </View>
            </View>

            <View className="mt-8">
              <Field id="verify-otp-input" invalid={Boolean(activeError)}>
                <Field.Label>
                  {t("auth.otp.enterDigits", { count: codeLength })}
                </Field.Label>

                <View className="py-2">
                  <InputOTPGroup
                    ref={otpInputRef}
                    type="number"
                    value={code}
                    onValueChange={handleCodeChange}
                    onComplete={handleVerify}
                    invalid={Boolean(activeError)}
                    disabled={loading || isLockedOut || isAlertOpen}
                    autoFocus
                    className="justify-between"
                  >
                    {slots.map((idx) => (
                      <InputOTPSlot key={idx} index={idx} />
                    ))}
                  </InputOTPGroup>
                </View>

                {activeError ? (
                  <View className="mt-1 flex-row items-center gap-1.5">
                    <Icon
                      name="WarningCircle"
                      size="sm"
                      color="status-rejected"
                    />
                    <Typography
                      variant="caption-12-medium"
                      color="status-rejected"
                    >
                      {activeError}
                    </Typography>
                  </View>
                ) : null}
              </Field>
            </View>

            <View className="mt-6 flex-row items-center justify-center">
              {!isExpired && !isLockedOut ? (
                <View className="flex-row items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 border border-border">
                  <Icon name="Clock" size="sm" color="text-muted" />
                  <Typography
                    variant="caption-12-medium"
                    color="text-muted"
                    style={{ fontVariant: ["tabular-nums"] }}
                  >
                    {t("auth.otp.resendInTimer", { time: formattedTime })}
                  </Typography>
                </View>
              ) : !isLockedOut ? (
                <View className="flex-row items-center gap-2">
                  <Typography variant="body-14" color="text-muted">
                    {t("auth.otp.didntGetCode")}
                  </Typography>
                  <Button
                    variant="ghost"
                    size="sm"
                    onPress={handleResend}
                    disabled={loading}
                    accessibilityLabel="Resend verification code"
                    className="h-8 min-h-0 px-2 py-0"
                  >
                    <Button.Label>{t("auth.otp.resendCode")}</Button.Label>
                  </Button>
                </View>
              ) : (
                <Typography variant="caption-12" color="status-rejected">
                  {t("auth.otp.rateLimited")}
                </Typography>
              )}
            </View>

            <View className="flex-1 min-h-[40px]" />

            <View className="pt-4">
              <Button
                variant="primary"
                size="lg"
                disabled={code.length !== codeLength || loading || isLockedOut}
                loading={loading}
                onPress={() => handleVerify(code)}
                testID="verify-submit-button"
                className="w-full"
              >
                <Button.Label>{t("auth.actions.verifyButton")}</Button.Label>
              </Button>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
        <Alert
          open={isAlertOpen}
          onOpenChange={(open) => {
            if (!open) handleDismissAlert()
          }}
          brand={
            <View className="size-12 items-center justify-center rounded-full bg-status-rejected-bg">
              <Icon name="WarningCircle" size={24} color="status-rejected" />
            </View>
          }
          title={t("auth.otp.tooManyAttemptsTitle")}
          description={t("auth.otp.tooManyAttempts")}
          actions={[
            {
              children: t("common.actions.close"),
              variant: "secondary",
              onPress: handleDismissAlert,
            },
          ]}
        />
      </View>
    </TouchableWithoutFeedback>
  )
}
