import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"

import { Badge } from "./badge"
import { Button } from "./button"
import { Field } from "./field"
import { Icon } from "./icon"
import { Input, InputGroup } from "./input"
import { Typography } from "./typography"

const meta = {
  title: "Components/Input",
  component: Input,
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

function InputDocumentationScreen() {
  const [employeeId] = React.useState("KRW-EMP-9201")
  const [reason, setReason] = React.useState("")
  const [showError, setShowError] = React.useState(false)
  const [contactNumber, setContactNumber] = React.useState("")
  const [isSubmitted, setIsSubmitted] = React.useState(false)

  const handleWorkflowSubmit = () => {
    if (!reason.trim()) {
      setShowError(true)
      return
    }
    setShowError(false)
    setIsSubmitted(true)
  }

  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      {/* Header & Introduction */}
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Input &amp; Field Primitives
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Adheres to docs/design.md §6 Component 11: Form Inputs &amp;
          Selectors. Lightweight, context-free mobile composition separating
          accessible metadata (Field) from the 48px touch container (InputGroup)
          and convenient shorthand (Input).
        </Typography>
      </View>

      {/* Core Architectural Principles */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Core Principles
          </Typography>
        </View>

        <View className="gap-4">
          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              1. Context-Free Native Architecture (D1)
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Mobile components pass props directly via clean React.Children
              clones, avoiding React Context overhead to maximize touch
              responsiveness and 60fps scrolling.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              2. Absolute Overlay Focus Ring (D2)
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Because React Native lacks CSS ring-inset, the 1.5px focus/error
              border is rendered via an absolute overlay View with
              pointerEvents=&quot;none&quot;, guaranteeing zero layout shift on
              focus and blur.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              3. Error Replaces Description + Icon (D3)
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              When invalid, the Field.Error replaces Field.Description in the
              same slot and renders a WarningCircle icon for WCAG 1.4.1
              non-color indicator compliance.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              4. Single Dim for Disabled &amp; Dedicated ReadOnly (D4)
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Disabled state applies bg-bg and 50% opacity to the input box only
              (labels and descriptions remain undimmed). ReadOnly allows
              selection and copying with no focus ring.
            </Typography>
          </View>
        </View>
      </View>

      {/* Anatomy Demo */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Composition Anatomy
          </Typography>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            Field + InputGroup + Prefix + Input + Suffix
          </Typography>
        </View>

        <Field id="anatomy-demo">
          <Field.Label optional>Work Email</Field.Label>
          <InputGroup>
            <InputGroup.Prefix>
              <Icon name="Envelope" size="sm" color="text-muted" />
            </InputGroup.Prefix>
            <InputGroup.Input placeholder="alex.smith@krew.dev" />
            <InputGroup.Suffix>
              <Badge variant="neutral" label="Verified" />
            </InputGroup.Suffix>
          </InputGroup>
          <Field.Description>
            Primary email address for system notifications
          </Field.Description>
        </Field>
      </View>

      {/* States Matrix */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            State Variants
          </Typography>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            Default, forced-focus preview, filled, invalid, disabled, and
            read-only
          </Typography>
        </View>

        <View className="gap-5">
          {/* Default */}
          <Field id="state-default">
            <Field.Label>Default Idle State</Field.Label>
            <Input placeholder="Standard placeholder..." />
            <Field.Description>
              Ready for user touch interaction
            </Field.Description>
          </Field>

          {/* Focused Overlay Simulation */}
          <Field id="state-focused">
            <Field.Label>Focused State (Simulated)</Field.Label>
            <InputGroup forceFocused>
              <InputGroup.Input defaultValue="Active typing in progress..." />
            </InputGroup>
            <Field.Description>
              1.5px brand focus ring without layout shift
            </Field.Description>
          </Field>

          {/* Filled */}
          <Field id="state-filled">
            <Field.Label>Filled State</Field.Label>
            <Input defaultValue="Engineering Operations" />
            <Field.Description>
              Populated with existing record data
            </Field.Description>
          </Field>

          {/* Invalid with Error */}
          <Field id="state-invalid" invalid>
            <Field.Label>Invalid / Error State</Field.Label>
            <Input defaultValue="incorrect.format" invalid />
            <Field.Error>
              Please enter a valid company email address.
            </Field.Error>
            <Field.Description>Replaced by error message</Field.Description>
          </Field>

          {/* Disabled */}
          <Field id="state-disabled" disabled>
            <Field.Label>Disabled State</Field.Label>
            <Input defaultValue="Locked Field Value" disabled />
            <Field.Description>Opacity 50% on box only</Field.Description>
          </Field>

          {/* ReadOnly */}
          <Field id="state-readonly" readOnly>
            <Field.Label>Read Only State</Field.Label>
            <Input defaultValue="KRW-EMP-98214" readOnly />
            <Field.Description>
              Copyable text, no focus border
            </Field.Description>
          </Field>
        </View>
      </View>

      {/* Prefix and Suffix Combinations */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Prefix &amp; Suffix Variations
          </Typography>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            Text prefixes, icons, and inset button actions
          </Typography>
        </View>

        <View className="gap-5">
          {/* Currency Prefix */}
          <Field id="ps-currency">
            <Field.Label>Daily Allowance</Field.Label>
            <InputGroup>
              <InputGroup.Prefix>
                <Typography variant="body-14-medium" color="text-muted">
                  $
                </Typography>
              </InputGroup.Prefix>
              <InputGroup.Input placeholder="0.00" keyboardType="numeric" />
              <InputGroup.Suffix>
                <Typography variant="caption-12" color="text-muted">
                  USD
                </Typography>
              </InputGroup.Suffix>
            </InputGroup>
          </Field>

          {/* Search Icon Prefix */}
          <Field id="ps-search">
            <Field.Label>Directory Search</Field.Label>
            <InputGroup>
              <InputGroup.Prefix>
                <Icon name="Search" size="sm" color="text-muted" />
              </InputGroup.Prefix>
              <InputGroup.Input placeholder="Search employee..." />
            </InputGroup>
          </Field>

          {/* Button Inset Suffix */}
          <Field id="ps-button">
            <Field.Label>OTP Verification</Field.Label>
            <InputGroup>
              <InputGroup.Input
                placeholder="6-digit code"
                keyboardType="number-pad"
                maxLength={6}
              />
              <InputGroup.Suffix inset="button">
                <Button variant="secondary" size="sm">
                  <Button.Label>Send Code</Button.Label>
                </Button>
              </InputGroup.Suffix>
            </InputGroup>
            <Field.Description>Code expires in 5 minutes</Field.Description>
          </Field>
        </View>
      </View>

      {/* HR Workflow Demonstration */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Interactive HR Workflow
          </Typography>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            Leave application form with dynamic state updates
          </Typography>
        </View>

        <View className="rounded-card border border-border bg-surface p-4">
          {isSubmitted ? (
            <View className="items-center gap-2 py-4">
              <View className="h-10 w-10 items-center justify-center rounded-full bg-status-approved">
                <Icon name="Check" size="md" color="text" />
              </View>
              <Typography variant="subhead-16" color="status-approved">
                Leave Request Submitted!
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                Your request for &quot;{reason}&quot; is pending supervisor
                review.
              </Typography>
              <View className="mt-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onPress={() => {
                    setIsSubmitted(false)
                    setReason("")
                    setShowError(false)
                  }}
                >
                  <Button.Label>New Request</Button.Label>
                </Button>
              </View>
            </View>
          ) : (
            <View className="gap-4">
              <Field id="wf-emp-id" readOnly>
                <Field.Label optional>Employee ID</Field.Label>
                <InputGroup readOnly>
                  <InputGroup.Prefix>
                    <Icon name="User" size="sm" color="text-muted" />
                  </InputGroup.Prefix>
                  <InputGroup.Input value={employeeId} readOnly />
                </InputGroup>
                <Field.Description>
                  Assigned HR record identifier
                </Field.Description>
              </Field>

              <Field id="wf-phone">
                <Field.Label optional>Emergency Contact</Field.Label>
                <InputGroup>
                  <InputGroup.Prefix>
                    <Typography variant="body-14-medium" color="text-muted">
                      +1
                    </Typography>
                  </InputGroup.Prefix>
                  <InputGroup.Input
                    placeholder="(555) 000-0000"
                    value={contactNumber}
                    onChangeText={setContactNumber}
                    keyboardType="phone-pad"
                  />
                </InputGroup>
              </Field>

              <Field id="wf-reason" invalid={showError}>
                <Field.Label>Leave Reason</Field.Label>
                <Input
                  placeholder="e.g. Doctor appointment, family event..."
                  value={reason}
                  onChangeText={(val) => {
                    setReason(val)
                    if (showError) setShowError(false)
                  }}
                  invalid={showError}
                />
                {showError ? (
                  <Field.Error>
                    Please specify a reason for your leave request
                  </Field.Error>
                ) : (
                  <Field.Description>
                    Required by company attendance policy
                  </Field.Description>
                )}
              </Field>

              <View className="mt-2 flex-row justify-end gap-2">
                <Button
                  variant="ghost"
                  size="md"
                  onPress={() => {
                    setReason("")
                    setContactNumber("")
                    setShowError(false)
                  }}
                >
                  <Button.Label>Clear</Button.Label>
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onPress={handleWorkflowSubmit}
                >
                  <Button.Icon name="CalendarCheck" />
                  <Button.Label>Submit Request</Button.Label>
                </Button>
              </View>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  )
}

export const Documentation: Story = {
  render: () => <InputDocumentationScreen />,
}

export const Default: Story = {
  render: () => (
    <View className="flex-1 bg-bg p-4">
      <Field id="story-default">
        <Field.Label>Full Name</Field.Label>
        <Input placeholder="Enter legal name..." />
        <Field.Description>
          As shown on official identification
        </Field.Description>
      </Field>
    </View>
  ),
}

export const States: Story = {
  render: () => (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ gap: 16 }}
    >
      <Field id="story-state-default">
        <Field.Label>Default</Field.Label>
        <Input placeholder="Idle state..." />
      </Field>

      <Field id="story-state-focused">
        <Field.Label>Focused (Simulated)</Field.Label>
        <InputGroup forceFocused>
          <InputGroup.Input defaultValue="Focus ring active" />
        </InputGroup>
      </Field>

      <Field id="story-state-invalid" invalid>
        <Field.Label>Invalid with Error</Field.Label>
        <Input defaultValue="bad-input" invalid />
        <Field.Error>Invalid format provided</Field.Error>
      </Field>

      <Field id="story-state-disabled" disabled>
        <Field.Label>Disabled</Field.Label>
        <Input defaultValue="Unavailable" disabled />
      </Field>

      <Field id="story-state-readonly" readOnly>
        <Field.Label>Read Only</Field.Label>
        <Input defaultValue="Read only value" readOnly />
      </Field>
    </ScrollView>
  ),
}

export const PrefixAndSuffix: Story = {
  render: () => (
    <View className="flex-1 gap-4 bg-bg p-4">
      <Field id="story-ps-search">
        <Field.Label>Search Employee</Field.Label>
        <InputGroup>
          <InputGroup.Prefix>
            <Icon name="Search" size="sm" color="text-muted" />
          </InputGroup.Prefix>
          <InputGroup.Input placeholder="Search..." />
        </InputGroup>
      </Field>

      <Field id="story-ps-button">
        <Field.Label>Verification Code</Field.Label>
        <InputGroup>
          <InputGroup.Input placeholder="Enter code" />
          <InputGroup.Suffix inset="button">
            <Button variant="secondary" size="sm">
              <Button.Label>Verify</Button.Label>
            </Button>
          </InputGroup.Suffix>
        </InputGroup>
      </Field>
    </View>
  ),
}
