import { type SupportedCountryCode } from "@krew/infra/phoneNumber"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"

import { Button } from "./button"
import { CountryPicker } from "./country-picker"
import { Field } from "./field"
import { InputGroup } from "./input"
import { Typography } from "./typography"

const meta = {
  title: "Components/CountryPicker",
  component: CountryPicker,
} satisfies Meta<typeof CountryPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => {
    return (
      <ScrollView
        className="flex-1 bg-bg p-4"
        contentContainerStyle={{ paddingBottom: 60 }}
      >
        <View className="mb-6">
          <Typography variant="display-28" color="text">
            CountryPicker
          </Typography>
          <Typography variant="body-14" color="text-muted" className="mt-1">
            Mobile country selector built for phone authentication (Issue #34).
            Integrates Button trigger with Gorhom BottomSheet and radio row
            selection.
          </Typography>
        </View>

        <View className="gap-4">
          <Typography variant="heading-20" color="text">
            Select Country
          </Typography>
          <CountryPicker defaultValue="IN">
            <CountryPicker.Trigger
              variant="secondary"
              size="md"
              className="w-full justify-between px-4"
            >
              {({ selectedCountry }) => (
                <>
                  <View className="flex-row items-center gap-3">
                    <Typography variant="subhead-16">
                      {selectedCountry?.flag}
                    </Typography>
                    <Typography variant="body-14" color="text">
                      {selectedCountry?.name} ({selectedCountry?.dial})
                    </Typography>
                  </View>
                  <Typography variant="caption-12" color="text-muted">
                    ▼
                  </Typography>
                </>
              )}
            </CountryPicker.Trigger>
            <CountryPicker.Content title="Select country">
              <CountryPicker.List />
            </CountryPicker.Content>
          </CountryPicker>
        </View>
      </ScrollView>
    )
  },
}

export const PreferredCountries: Story = {
  render: () => (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      <View className="mb-4">
        <Typography variant="heading-20" color="text">
          Preferred Countries (US, GB pinned)
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Pinned countries are rendered first at the top, followed by remaining
          supported countries sorted alphabetically.
        </Typography>
      </View>

      <CountryPicker defaultValue="US" preferredCountries={["US", "GB"]}>
        <CountryPicker.Trigger
          variant="secondary"
          size="md"
          className="w-full justify-between px-4"
        >
          {({ selectedCountry }) => (
            <>
              <View className="flex-row items-center gap-3">
                <Typography variant="subhead-16">
                  {selectedCountry?.flag}
                </Typography>
                <Typography variant="body-14" color="text">
                  {selectedCountry?.name} ({selectedCountry?.dial})
                </Typography>
              </View>
              <Typography variant="caption-12" color="text-muted">
                ▼
              </Typography>
            </>
          )}
        </CountryPicker.Trigger>
        <CountryPicker.Content title="Choose your country">
          <CountryPicker.List />
        </CountryPicker.Content>
      </CountryPicker>
    </ScrollView>
  ),
}

export const CustomTriggerButton: Story = {
  render: () => {
    function ControlledPicker() {
      const [country, setCountry] = React.useState<SupportedCountryCode>("IN")

      return (
        <ScrollView
          className="flex-1 bg-bg p-4"
          contentContainerStyle={{ paddingBottom: 60 }}
        >
          <View className="mb-4">
            <Typography variant="heading-20" color="text">
              Custom Button Styling
            </Typography>
            <Typography variant="body-14" color="text-muted" className="mt-1">
              Trigger passes through all ButtonProps directly.
            </Typography>
          </View>

          <CountryPicker value={country} onValueChange={setCountry}>
            <CountryPicker.Trigger variant="secondary" size="md">
              <Button.Label>{`Selected: ${country} (Tap to change)`}</Button.Label>
            </CountryPicker.Trigger>
            <CountryPicker.Content title="Select country">
              <CountryPicker.List />
            </CountryPicker.Content>
          </CountryPicker>
        </ScrollView>
      )
    }

    return <ControlledPicker />
  },
}

export const PhoneLoginRecipe: Story = {
  render: () => {
    function PhoneLoginScreen() {
      const [country, setCountry] = React.useState<SupportedCountryCode>("IN")
      const [phone, setPhone] = React.useState("")

      return (
        <ScrollView
          className="flex-1 bg-bg p-4"
          contentContainerStyle={{ paddingBottom: 60 }}
        >
          <View className="mb-6">
            <Typography variant="display-28" color="text">
              Sign In
            </Typography>
            <Typography variant="body-14" color="text-muted" className="mt-1">
              Enter your mobile phone number to receive a verification OTP.
            </Typography>
          </View>

          <Field id="login-phone-number">
            <Field.Label>Mobile Phone Number</Field.Label>
            <CountryPicker value={country} onValueChange={setCountry}>
              <View className="flex-row items-center gap-2">
                <CountryPicker.Trigger
                  variant="secondary"
                  size="md"
                  className="gap-2"
                >
                  {({ selectedCountry }) => (
                    <>
                      <Typography variant="subhead-16">
                        {selectedCountry?.flag}
                      </Typography>
                      <Typography variant="body-14" color="text">
                        {selectedCountry?.dial}
                      </Typography>
                      <Typography variant="caption-12" color="text-muted">
                        ▼
                      </Typography>
                    </>
                  )}
                </CountryPicker.Trigger>

                <View className="flex-1">
                  <InputGroup>
                    <InputGroup.Input
                      placeholder={
                        country === "IN" ? "98765 43210" : "Mobile number"
                      }
                      keyboardType="phone-pad"
                      value={phone}
                      onChangeText={setPhone}
                    />
                  </InputGroup>
                </View>
              </View>

              <CountryPicker.Content title="Select country">
                <CountryPicker.List />
              </CountryPicker.Content>
            </CountryPicker>
            <Field.Description>
              Standard carrier SMS and data rates may apply.
            </Field.Description>
          </Field>

          <View className="mt-6">
            <Button
              variant="primary"
              size="lg"
              disabled={phone.replace(/\D/g, "").length < 5}
            >
              <Button.Label>Send OTP</Button.Label>
            </Button>
          </View>
        </ScrollView>
      )
    }

    return <PhoneLoginScreen />
  },
}

export const DisabledState: Story = {
  render: () => (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      <View className="mb-4">
        <Typography variant="heading-20" color="text">
          Disabled State
        </Typography>
      </View>

      <CountryPicker defaultValue="IN" disabled>
        <CountryPicker.Trigger
          variant="secondary"
          size="md"
          className="w-full justify-between px-4"
        >
          {({ selectedCountry }) => (
            <>
              <View className="flex-row items-center gap-3">
                <Typography variant="subhead-16">
                  {selectedCountry?.flag}
                </Typography>
                <Typography variant="body-14" color="text">
                  {selectedCountry?.name} ({selectedCountry?.dial})
                </Typography>
              </View>
              <Typography variant="caption-12" color="text-muted">
                ▼
              </Typography>
            </>
          )}
        </CountryPicker.Trigger>
        <CountryPicker.Content title="Select country">
          <CountryPicker.List />
        </CountryPicker.Content>
      </CountryPicker>
    </ScrollView>
  ),
}
