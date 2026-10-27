import {
  Badge,
  Button,
  Card,
  CountryPicker,
  Field,
  Input,
  Typography,
  type SupportedCountryCode,
} from "@krew/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

const meta = {
  title: "Components/CountryPicker",
  component: CountryPicker,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof CountryPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Documentation: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl space-y-10 bg-bg p-8 text-text">
      {/* Title & Introduction */}
      <div>
        <div className="flex items-center gap-3">
          <Typography as="h1" variant="display-28" color="text">
            CountryPicker (Web)
          </Typography>
          <Badge variant="info">Web Primitive</Badge>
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
          the <code>&lt;Select&gt;</code> primitive with Base UI encapsulation
          on both desktop and mobile web.
        </Typography>
      </div>

      {/* Key Architectural Decisions */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Key Architectural Decisions
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              D1: Standard Select UX
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Consistent behavior across desktop and mobile web using standard
              select dropdown mechanics. Clean, focused list without unnecessary
              search or filter inputs for the 9 supported nations.
            </Typography>
          </div>

          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              D2: Strict Typography Token Enforcement
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              All rendered text (flags, country names, dial codes) strictly
              utilizes{" "}
              <code>
                &lt;Typography as=&quot;span&quot; variant=&quot;...&quot;&gt;
              </code>
              . Zero raw HTML text elements.
            </Typography>
          </div>

          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              D3: Shared Phone Infrastructure
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Driven by <code>@krew/infra/phoneNumber</code> metadata with
              length rules, regex validators, flags, and E.164 normalization
              shared with native apps and backend services.
            </Typography>
          </div>

          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              D4: Pinned Preferred Countries
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Defaults to pinning India (<code>IN</code>) at the top of the
              list, with remainder sorted alphabetically by localized name.
            </Typography>
          </div>
        </div>
      </section>

      {/* Anatomy & API */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Usage Pattern
          </Typography>
        </div>
        <Card className="p-4">
          <pre className="overflow-x-auto rounded-button bg-bg p-3 font-mono text-caption-12 text-text">
            {`import { CountryPicker } from "@krew/ui"

// Default full format
<CountryPicker
  value={country}
  onValueChange={setCountry}
  preferredCountries={["IN"]}
/>

// Compact dial code mode (for phone inputs)
<CountryPicker
  value={country}
  onValueChange={setCountry}
  formatTrigger="dial"
  className="w-28"
/>`}
          </pre>
        </Card>
      </section>
    </div>
  ),
}

export const Default: Story = {
  render: () => (
    <div className="w-80">
      <CountryPicker defaultValue="IN" />
    </div>
  ),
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
}

export const FormatTriggerDial: Story = {
  render: () => (
    <div className="w-32">
      <CountryPicker defaultValue="IN" formatTrigger="dial" />
    </div>
  ),
}

export const FormatTriggerName: Story = {
  render: () => (
    <div className="w-80">
      <CountryPicker defaultValue="IN" formatTrigger="name" />
    </div>
  ),
}

export const Controlled: Story = {
  render: () => {
    const [code, setCode] = React.useState<SupportedCountryCode>("IN")
    return (
      <div className="w-80 space-y-3">
        <CountryPicker value={code} onValueChange={setCode} />
        <Typography variant="caption-12" color="text-muted">
          Selected Country: <strong>{code}</strong>
        </Typography>
      </div>
    )
  },
}

export const PhoneLoginRecipe: Story = {
  render: () => {
    const [country, setCountry] = React.useState<SupportedCountryCode>("IN")
    const [phone, setPhone] = React.useState("")

    return (
      <Card className="w-96 p-6 space-y-4">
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
}

export const Disabled: Story = {
  render: () => (
    <div className="w-80">
      <CountryPicker defaultValue="IN" disabled />
    </div>
  ),
}
