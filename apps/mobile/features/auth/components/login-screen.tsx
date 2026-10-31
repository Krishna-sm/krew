import { OTP_CODE_LENGTH } from "@krew/contracts-auth"
import {
  COUNTRIES,
  type SupportedCountryCode,
  toNationalNumber,
} from "@krew/infra/phoneNumber"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { CountryPicker } from "@krew/ui-native/components/country-picker"
import { Field } from "@krew/ui-native/components/field"
import { Icon } from "@krew/ui-native/components/icon"
import { Image } from "@krew/ui-native/components/image"
import { Input, type TextInputHandle } from "@krew/ui-native/components/input"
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
import { BRAND } from "../../../lib/brand"
import type { LoginScreenProps, PhoneSignInData } from "../types"

export function LoginScreen({
  defaultValues = { country: "IN", phone: "" },
  loading = false,
  disabled = false,
  errorMessage = null,
  onSendCode,
}: LoginScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const [country, setCountry] = React.useState<SupportedCountryCode>(
    defaultValues.country
  )
  const [phone, setPhone] = React.useState<string>(defaultValues.phone)
  const [hasInteracted, setHasInteracted] = React.useState(false)
  const [isFocused, setIsFocused] = React.useState(false)
  const [isKeyboardVisible, setIsKeyboardVisible] = React.useState(false)
  const phoneInputRef = React.useRef<TextInputHandle | null>(null)

  React.useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setIsKeyboardVisible(true)
    )
    const hide = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setIsKeyboardVisible(false)
    )
    const timer = setTimeout(() => {
      phoneInputRef.current?.focus()
    }, 150)

    return () => {
      show.remove()
      hide.remove()
      clearTimeout(timer)
    }
  }, [])

  const countryConfig = COUNTRIES[country]

  const handlePhoneChange = (text: string) => {
    setHasInteracted(true)
    const nationalDigits = toNationalNumber(text, country)
    setPhone(nationalDigits)
  }

  const handleCountryChange = (nextCountry: SupportedCountryCode) => {
    setCountry(nextCountry)
    if (phone) {
      setPhone(toNationalNumber(phone, nextCountry))
    }
  }

  const isValidPhone = countryConfig.valid(phone)
  const showValidationWarning =
    hasInteracted && phone.length > 0 && !isValidPhone
  const isSubmitDisabled = !phone.trim() || !isValidPhone || loading || disabled

  const handleSubmit = () => {
    if (isSubmitDisabled) return
    Keyboard.dismiss()
    const data: PhoneSignInData = {
      country,
      phone: phone.trim(),
    }
    onSendCode(data)
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View
        testID="login-screen"
        className="flex-1 bg-bg"
        style={{
          paddingTop: insets.top + 16,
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
            <View className="flex-row items-center gap-2.5">
              <Image
                src={BRAND.splashIcon}
                alt={BRAND.name}
                width={32}
                height={32}
                fit="contain"
              />
              <View className="flex-row items-end">
                <Typography variant="heading-20" color="text">
                  {BRAND.name.toLowerCase()}
                </Typography>
                <View className="mb-1.5 ml-0.5 h-1.5 w-1.5 rounded-full bg-brand" />
              </View>
            </View>

            <View className="mt-8 gap-2">
              <Typography variant="display-28" color="text">
                {t("auth.signInTitle")}
              </Typography>
              <Typography variant="body-14" color="text-muted">
                {t("auth.signInSubtitle")}
              </Typography>
            </View>

            <View className="mt-8">
              <Field
                id="login-phone"
                invalid={Boolean(errorMessage || showValidationWarning)}
              >
                <Field.Label>{t("auth.phone.label")}</Field.Label>

                <CountryPicker
                  value={country}
                  onValueChange={handleCountryChange}
                >
                  <View className="flex-row items-center gap-2">
                    <CountryPicker.Trigger
                      variant="secondary"
                      size="md"
                      className="min-w-[88px] flex-row items-center justify-between px-3"
                    >
                      {({ selectedCountry }) => (
                        <View className="flex-row items-center gap-1.5">
                          <Typography variant="subhead-16">
                            {selectedCountry?.flag}
                          </Typography>
                          <Typography variant="body-14-medium" color="text">
                            {selectedCountry?.dial}
                          </Typography>
                          <Icon
                            name="ChevronDown"
                            size="sm"
                            color="text-muted"
                          />
                        </View>
                      )}
                    </CountryPicker.Trigger>

                    <View className="flex-1">
                      <Input
                        ref={phoneInputRef}
                        value={phone}
                        onChangeText={handlePhoneChange}
                        placeholder={countryConfig.placeholder}
                        keyboardType="phone-pad"
                        textContentType="telephoneNumber"
                        autoComplete="tel"
                        returnKeyType="done"
                        onSubmitEditing={handleSubmit}
                        accessibilityLabel="Mobile number"
                        accessibilityHint={`Enter phone number for ${countryConfig.name}`}
                        testID="login-phone-input"
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        forceFocused={isFocused}
                      />
                    </View>
                  </View>

                  <CountryPicker.Content title="Select country">
                    <CountryPicker.List />
                  </CountryPicker.Content>
                </CountryPicker>

                {errorMessage ? (
                  <Field.Error>{errorMessage}</Field.Error>
                ) : showValidationWarning ? (
                  <Field.Error>
                    {t("auth.phone.invalidForCountry", {
                      country: countryConfig.name,
                    })}
                  </Field.Error>
                ) : (
                  <Field.Description>
                    {t("auth.phone.codeDescription", {
                      count: OTP_CODE_LENGTH,
                    })}
                  </Field.Description>
                )}
              </Field>
            </View>

            <View className="flex-1 min-h-[40px]" />

            <View className="gap-3 pt-4">
              <Button
                variant="primary"
                size="lg"
                disabled={isSubmitDisabled}
                loading={loading}
                onPress={handleSubmit}
                testID="login-submit-button"
                className="w-full"
              >
                <Button.Label>{t("auth.actions.sendOtp")}</Button.Label>
              </Button>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </TouchableWithoutFeedback>
  )
}
