import type { SupportedCountryCode } from "@krew/infra/phoneNumber"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Badge } from "../badge"
import { Button } from "../button"
import { Card } from "../card"
import { Field } from "../field"
import { Input } from "../input"
import { Typography } from "../typography"
import { CountryPicker } from "./country-picker"

const meta = {
  title: "Components/CountryPicker",
  component: CountryPicker,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof CountryPicker>

export default meta
type Story = StoryObj<typeof meta>

const screen = within(document.body)

async function openCountries(trigger: HTMLElement) {
  await userEvent.click(trigger)
  return screen.findByRole("listbox")
}

const optionNames = (listbox: HTMLElement) =>
  within(listbox)
    .getAllByRole("option")
    .map((option) => option.textContent ?? "")

const expectListboxClosed = () =>
  waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())

export const Documentation: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl space-y-10 bg-bg p-8 text-text">
      {/* Title & Introduction */}
      <div>
        <div className="flex items-center gap-3">
          <Typography as="h1" variant="display-28" color="text">
            CountryPicker (Web)
          </Typography>
          <Badge variant="info">Web Component</Badge>
          <Badge variant="neutral">Phone Login Flow</Badge>
        </div>
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className="mt-2 max-w-3xl leading-relaxed"
        >
          The Web CountryPicker provides an accessible dropdown selector for the
          9 supported nations (<code>IN</code>, <code>US</code>, <code>GB</code>
          , <code>CA</code>, <code>AU</code>, <code>DE</code>, <code>FR</code>,{" "}
          <code>SG</code>, <code>AE</code>). Adheres to standard web UX using
          the standard dropdown selector on both desktop and mobile web.
        </Typography>
      </div>

      {/* Component Anatomy */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Component Anatomy
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              1. Trigger Button
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="leading-relaxed"
            >
              The interactive 48px (<code>h-12</code>) trigger element. Displays
              the selected country&apos;s flag emoji, localized name, and/or
              international dial code based on <code>formatTrigger</code>, along
              with a rotating chevron indicator. Supports custom layouts via{" "}
              <code>renderTrigger</code>.
            </Typography>
          </div>

          <div className="space-y-2 rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              2. Dropdown Listbox
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="leading-relaxed"
            >
              The portaled listbox popup displaying selectable countries. Pins
              preferred countries (defaults to India <code>IN</code>) at the
              top, followed by an alphabetical list. Each option row displays
              the flag, country name, dial code, and active selection checkmark.
            </Typography>
          </div>
        </div>
      </section>

      {/* Usage Guidelines */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Usage Guidelines
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              Phone Login Flows
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1 leading-relaxed"
            >
              Use <code>formatTrigger=&quot;dial&quot;</code> to render a
              compact trigger showing flag and dial code (e.g. 🇮🇳 +91) intended
              to pair alongside a phone number input.
            </Typography>
          </div>

          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              Strict Typography Tokens
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1 leading-relaxed"
            >
              All rendered text strictly utilizes{" "}
              <code>&lt;Typography as=&quot;span&quot;&gt;</code> with design
              tokens (<code>subhead-16</code> for flags, <code>body-14</code>{" "}
              for names, <code>caption-12</code> for dial codes).
            </Typography>
          </div>

          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              Shared Phone Infrastructure
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1 leading-relaxed"
            >
              Driven by <code>@krew/infra/phoneNumber</code> metadata with
              length rules, regex validators, flags, and E.164 normalization
              shared across web, mobile, and backend services.
            </Typography>
          </div>

          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              Pinned Preferred Countries
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1 leading-relaxed"
            >
              Configure <code>preferredCountries</code> to pin high-frequency
              destinations (e.g. <code>[&quot;IN&quot;, &quot;US&quot;]</code>)
              to the top of the dropdown for fast user selection.
            </Typography>
          </div>
        </div>
      </section>

      {/* Code Example */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Usage Pattern
          </Typography>
        </div>
        <Card className="p-4">
          <pre className="overflow-x-auto rounded-button bg-bg p-3 font-mono text-caption-12 text-text">
            {`import { CountryPicker } from "@krew/ui/components/country-picker"

// Default full trigger format
<CountryPicker
  value={country}
  onValueChange={setCountry}
  preferredCountries={["IN"]}
/>

// Compact dial code format for phone inputs
<CountryPicker
  value={country}
  onValueChange={setCountry}
  formatTrigger="dial"
  className="w-28 shrink-0"
/>`}
          </pre>
        </Card>
      </section>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: "CountryPicker (Web)" })
    ).toBeVisible()
    await expect(
      canvas.getByText(/from "@krew\/ui\/components\/country-picker"/)
    ).toBeInTheDocument()
  },
}

export const Default: Story = {
  render: () => (
    <div className="w-80">
      <CountryPicker defaultValue="IN" />
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Select country" })
    await expect(trigger).toHaveTextContent("India")
    await expect(trigger).toHaveTextContent("+91")

    const listbox = await openCountries(trigger)
    const names = optionNames(listbox)
    await expect(names).toHaveLength(9)
    // India is pinned first, then the rest are alphabetical.
    await expect(names[0]).toContain("India")
    await expect(names[1]).toContain("Australia")

    await userEvent.click(
      within(listbox).getByRole("option", { name: /Singapore/ })
    )
    await expectListboxClosed()
    await expect(trigger).toHaveTextContent("Singapore")
    await expect(trigger).toHaveTextContent("+65")
  },
}

export const PreferredCountries: Story = {
  render: () => (
    <div className="w-80">
      <CountryPicker
        defaultValue="US"
        preferredCountries={["US", "IN"]}
        placeholder="Select country"
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Select country" })
    await expect(trigger).toHaveTextContent("United States")

    const names = optionNames(await openCountries(trigger))
    await expect(names[0]).toContain("United States")
    await expect(names[1]).toContain("India")
    await expect(names[2]).toContain("Australia")
  },
}

export const AllowedSubset: Story = {
  render: () => (
    <div className="w-80">
      <CountryPicker
        defaultValue="IN"
        allowedCountries={["IN", "US", "GB", "AE"]}
        placeholder="Allowed regions"
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Select country" })
    const listbox = await openCountries(trigger)
    const names = optionNames(listbox)
    await expect(names).toHaveLength(4)
    await expect(names.join(" ")).not.toContain("Germany")

    await userEvent.click(
      within(listbox).getByRole("option", { name: /United Arab Emirates/ })
    )
    await expectListboxClosed()
    await expect(trigger).toHaveTextContent("+971")
  },
}

export const FormatTriggerDial: Story = {
  render: () => (
    <div className="w-32">
      <CountryPicker defaultValue="IN" formatTrigger="dial" />
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Select country" })
    await expect(trigger).toHaveTextContent("+91")
    await expect(trigger).not.toHaveTextContent("India")
  },
}

export const FormatTriggerName: Story = {
  render: () => (
    <div className="w-80">
      <CountryPicker defaultValue="IN" formatTrigger="name" />
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Select country" })
    await expect(trigger).toHaveTextContent("India")
    await expect(trigger).not.toHaveTextContent("+91")
  },
}

export const CustomRenderTrigger: Story = {
  render: () => (
    <div className="w-80">
      <CountryPicker
        defaultValue="IN"
        renderTrigger={(country) => (
          <div className="flex items-center gap-2">
            <span className="text-subhead-16" aria-hidden="true">
              {country.flag}
            </span>
            <Typography as="span" variant="body-14" className="font-semibold">
              {country.code}
            </Typography>
            <span className="rounded bg-brand-soft px-1.5 py-0.5 text-caption-12 text-brand-text">
              {country.dial}
            </span>
          </div>
        )}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Select country" })
    await expect(trigger).toHaveTextContent("IN+91")

    const listbox = await openCountries(trigger)
    await userEvent.click(
      within(listbox).getByRole("option", { name: /United Kingdom/ })
    )
    await expectListboxClosed()
    await expect(trigger).toHaveTextContent("GB+44")
  },
}

export const Controlled: Story = {
  render: () => {
    const [code, setCode] = React.useState<SupportedCountryCode>("IN")
    return (
      <div className="w-80 space-y-4">
        <CountryPicker value={code} onValueChange={setCode} />
        <div className="flex items-center justify-between rounded-card border border-border bg-surface p-3">
          <Typography variant="caption-12" color="text-muted">
            Selected: <strong className="text-text">{code}</strong>
          </Typography>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setCode("IN")}>
              🇮🇳 IN
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setCode("US")}>
              🇺🇸 US
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setCode("GB")}>
              🇬🇧 GB
            </Button>
          </div>
        </div>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Select country" })
    const selected = () => canvas.getByText(/./, { selector: "strong" })
    await expect(selected()).toHaveTextContent("IN")

    await userEvent.click(canvas.getByRole("button", { name: /GB/ }))
    await expect(selected()).toHaveTextContent("GB")
    await expect(trigger).toHaveTextContent("United Kingdom")

    const listbox = await openCountries(trigger)
    await userEvent.click(
      within(listbox).getByRole("option", { name: /Canada/ })
    )
    await expectListboxClosed()
    await expect(selected()).toHaveTextContent("CA")
    await expect(trigger).toHaveTextContent("Canada")
  },
}

export const PhoneLoginRecipe: Story = {
  render: () => {
    const [country, setCountry] = React.useState<SupportedCountryCode>("IN")
    const [phone, setPhone] = React.useState("")

    return (
      <Card className="w-96 space-y-4 p-6">
        <div>
          <Typography as="h3" variant="heading-20" color="text">
            Sign In with Phone
          </Typography>
          <Typography
            as="p"
            variant="caption-12"
            color="text-muted"
            className="mt-1"
          >
            Enter your mobile number to receive a verification OTP.
          </Typography>
        </div>

        <Field id="phone-login-field">
          <Field.Label>Mobile Number</Field.Label>
          <div className="flex gap-2">
            <CountryPicker
              value={country}
              onValueChange={setCountry}
              formatTrigger="dial"
              className="w-28 shrink-0"
              aria-label="Country dial code"
            />
            <Input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="98765 43210"
              className="flex-1"
              aria-label="Phone number"
            />
          </div>
          <Field.Description>
            We will send a 6-digit verification code.
          </Field.Description>
        </Field>

        <Button variant="primary" className="w-full">
          Send Verification Code
        </Button>
      </Card>
    )
  },
  play: async ({ canvas }) => {
    const dial = canvas.getByRole("combobox", { name: "Country dial code" })
    await expect(dial).toHaveTextContent("+91")

    const listbox = await openCountries(dial)
    await userEvent.click(
      within(listbox).getByRole("option", { name: /United States/ })
    )
    await expectListboxClosed()
    await expect(dial).toHaveTextContent("+1")

    const phone = canvas.getByRole("textbox", { name: "Phone number" })
    await userEvent.type(phone, "4155550100")
    await expect(phone).toHaveValue("4155550100")
  },
}

export const InField: Story = {
  render: () => (
    <div className="w-80 space-y-4">
      <Field id="country-field">
        <Field.Label>Registered Tax Residency</Field.Label>
        <CountryPicker defaultValue="IN" />
        <Field.Description>
          Required for statutory compliance and payroll calculations.
        </Field.Description>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox")
    await expect(trigger).toHaveAccessibleDescription(
      "Required for statutory compliance and payroll calculations."
    )
    await expect(trigger).toHaveAttribute("aria-required", "true")
    await expect(trigger).toHaveTextContent("India")
  },
}

export const Invalid: Story = {
  render: () => (
    <div className="w-80 space-y-4">
      <Field invalid id="invalid-country-field">
        <Field.Label>Country of Incorporation</Field.Label>
        <CountryPicker placeholder="Select country..." />
        <Field.Error>Please select a valid country to continue.</Field.Error>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox")
    await expect(trigger).toHaveAttribute("aria-invalid", "true")
    await expect(trigger).toHaveAccessibleDescription(
      "Please select a valid country to continue."
    )
  },
}

export const Disabled: Story = {
  render: () => (
    <div className="w-80">
      <CountryPicker defaultValue="IN" disabled />
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Select country" })
    await expect(trigger).toHaveTextContent("India")
    await userEvent.click(trigger)
    await expect(screen.queryByRole("listbox")).toBeNull()
  },
}
