import { zodResolver } from "@hookform/resolvers/zod"
import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { useForm } from "react-hook-form"
import { expect, userEvent, within } from "storybook/test"
import { z } from "zod"

import { Badge } from "../badge"
import { Button } from "../button"
import { Field } from "../field"
import { Icon } from "../icon"
import { Typography } from "../typography"
import { Input, InputGroup } from "./input"

const meta = {
  title: "Components/Input",
  component: Input,
  parameters: {
    layout: "padded",
  },
  argTypes: {
    placeholder: {
      control: "text",
      description: "Placeholder text for the input",
    },
    disabled: {
      control: "boolean",
      description: "Disables interaction and applies 50% opacity",
    },
    readOnly: {
      control: "boolean",
      description:
        "Read-only state allowing selection/copying without editability",
    },
    invalid: {
      control: "boolean",
      description: "Marks field as invalid with error border",
    },
  },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Documentation: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl space-y-10 bg-bg p-8 text-text">
      {/* Title & Introduction */}
      <div>
        <Typography as="h1" variant="display-28" color="text">
          Input & Field Primitive Documentation
        </Typography>
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className="mt-2 max-w-3xl leading-relaxed"
        >
          The Input and Field primitives for Web (<code>@krew/ui</code>) adhere
          to{" "}
          <code>docs/design.md §6 Component 11: Form Inputs & Selectors</code>.
          Built using a composition architecture separating form metadata (
          <code>Field</code>) from the interactive 48px box (
          <code>InputGroup</code>) and convenient shorthand (<code>Input</code>
          ).
        </Typography>
      </div>

      {/* Core Architectural Decisions */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Key Architectural Decisions
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              D1: Clear Primitive Separation
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              <code>Field</code> owns form metadata (label, description, error,
              accessibility IDs).
              <code>InputGroup</code> owns the 48px interactive container,
              prefix, suffix, and states.
              <code>Input</code> is a clean shorthand wrapper.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              D2: Zero Layout-Shift Focus Ring
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              On Web, the 1.5px focus/error ring uses{" "}
              <code>focus-within:ring-[0.5px] focus-within:ring-inset</code>{" "}
              over a 1px base border, guaranteeing zero pixel jitter when
              focusing or validating.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              D3: Error Replaces Description + Icon
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              When <code>invalid</code>, the error message replaces the
              description in the same slot. Includes <code>WarningCircle</code>{" "}
              icon for WCAG 1.4.1 non-color indicator compliance.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography as="h3" variant="subhead-16" color="text">
              D4: Single Dim for Disabled vs ReadOnly
            </Typography>
            <Typography
              as="p"
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Disabled dims the container with <code>bg-bg opacity-50</code>{" "}
              once (avoiding compounding opacity).
              <code>readOnly</code> displays <code>bg-bg</code> while remaining
              selectable and copyable.
            </Typography>
          </div>
        </div>
      </section>

      {/* Anatomy */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Composition Anatomy
          </Typography>
        </div>
        <div className="rounded-card border border-border bg-surface p-6">
          <div className="max-w-md space-y-4">
            <Field id="doc-demo-field">
              <Field.Label optional>Work Email</Field.Label>
              <InputGroup>
                <InputGroup.Prefix>
                  <Icon name="Envelope" size="sm" className="text-text-muted" />
                </InputGroup.Prefix>
                <InputGroup.Input placeholder="alex.smith@krew.dev" />
                <InputGroup.Suffix>
                  <Badge variant="neutral">
                    <Badge.Label>Verified</Badge.Label>
                  </Badge>
                </InputGroup.Suffix>
              </InputGroup>
              <Field.Description>
                Your primary contact email for payroll and HR communications.
              </Field.Description>
            </Field>
          </div>
        </div>
      </section>
    </div>
  ),
  play: async ({ canvas }) => {
    const email = canvas.getByRole("textbox", { name: /Work Email/ })
    await expect(email).toHaveAccessibleDescription(
      "Your primary contact email for payroll and HR communications."
    )
    await userEvent.type(email, "alex@krew.dev")
    await expect(email).toHaveValue("alex@krew.dev")
    await expect(canvas.getByText("Verified")).toBeVisible()
  },
}

export const Default: Story = {
  args: {
    placeholder: "Enter full name...",
    disabled: false,
    readOnly: false,
    invalid: false,
  },
  render: (args) => (
    <div className="max-w-md p-6">
      <Field id="default-input">
        <Field.Label>Full Name</Field.Label>
        <Input {...args} />
        <Field.Description>
          As it appears on your passport or ID
        </Field.Description>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Full Name" })
    await expect(input).toBeRequired()
    await expect(input).toHaveAccessibleDescription(
      "As it appears on your passport or ID"
    )
    await expect(input).not.toHaveAttribute("aria-invalid", "true")

    await userEvent.type(input, "Alex Smith")
    await expect(input).toHaveValue("Alex Smith")
  },
}

export const States: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-1 gap-6 p-6 md:grid-cols-2">
      {/* Default State */}
      <Field id="state-default">
        <Field.Label>Default State</Field.Label>
        <Input placeholder="Ready for input..." />
        <Field.Description>Standard idle input state</Field.Description>
      </Field>

      {/* Filled State */}
      <Field id="state-filled">
        <Field.Label>Filled State</Field.Label>
        <Input defaultValue="Engineering" />
        <Field.Description>Contains valid existing value</Field.Description>
      </Field>

      {/* Invalid State with Error */}
      <Field id="state-invalid" invalid>
        <Field.Label>Invalid / Error State</Field.Label>
        <Input defaultValue="invalid-email-format" invalid />
        <Field.Error>Please enter a valid company email address.</Field.Error>
        <Field.Description>
          This description is replaced when invalid
        </Field.Description>
      </Field>

      {/* Disabled State */}
      <Field id="state-disabled" disabled>
        <Field.Label>Disabled State</Field.Label>
        <Input defaultValue="System Generated Value" disabled />
        <Field.Description>
          Single dim opacity (50%) on box only
        </Field.Description>
      </Field>

      {/* ReadOnly State */}
      <Field id="state-readonly" readOnly>
        <Field.Label>Read Only State</Field.Label>
        <Input defaultValue="KRW-EMP-84920" readOnly />
        <Field.Description>
          Copyable and focusable, but cannot be modified
        </Field.Description>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: "Filled State" })
    ).toHaveValue("Engineering")

    const invalid = canvas.getByRole("textbox", {
      name: "Invalid / Error State",
    })
    await expect(invalid).toHaveAttribute("aria-invalid", "true")
    await expect(invalid).toHaveAccessibleDescription(
      "Please enter a valid company email address."
    )

    const disabled = canvas.getByRole("textbox", { name: "Disabled State" })
    await expect(disabled).toBeDisabled()

    const readOnly = canvas.getByRole("textbox", { name: "Read Only State" })
    await userEvent.type(readOnly, "X")
    await expect(readOnly).toHaveValue("KRW-EMP-84920")
    await expect(readOnly).toHaveFocus()
  },
}

export const PrefixAndSuffix: Story = {
  render: () => {
    const PasswordInput = () => {
      const [showPassword, setShowPassword] = React.useState(false)
      return (
        <Field id="demo-password">
          <Field.Label>Password</Field.Label>
          <InputGroup>
            <InputGroup.Input
              type={showPassword ? "text" : "password"}
              placeholder="Enter strong password..."
            />
            <InputGroup.Suffix inset="button">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <Icon name={showPassword ? "EyeSlash" : "Eye"} size={20} />
              </Button>
            </InputGroup.Suffix>
          </InputGroup>
          <Field.Description>Must be at least 8 characters</Field.Description>
        </Field>
      )
    }

    return (
      <div className="max-w-md space-y-6 p-6">
        {/* Leading Currency Prefix */}
        <Field id="prefix-currency">
          <Field.Label>Daily Allowance</Field.Label>
          <InputGroup>
            <InputGroup.Prefix>
              <Typography variant="body-14-medium" color="text-muted">
                $
              </Typography>
            </InputGroup.Prefix>
            <InputGroup.Input type="number" placeholder="0.00" />
            <InputGroup.Suffix>
              <Typography variant="caption-12" color="text-muted">
                USD / day
              </Typography>
            </InputGroup.Suffix>
          </InputGroup>
          <Field.Description>
            Maximum standard allowance is $150.00
          </Field.Description>
        </Field>

        {/* Leading Icon Prefix (Search) */}
        <Field id="prefix-search">
          <Field.Label>Search Directory</Field.Label>
          <InputGroup>
            <InputGroup.Prefix>
              <Icon name="Search" size="sm" className="text-text-muted" />
            </InputGroup.Prefix>
            <InputGroup.Input placeholder="Search employee by name, role or ID..." />
          </InputGroup>
        </Field>

        {/* Interactive Password Toggle */}
        <PasswordInput />

        {/* Trailing Inset Button */}
        <Field id="suffix-button">
          <Field.Label>Verification Code</Field.Label>
          <InputGroup>
            <InputGroup.Input placeholder="6-digit code..." />
            <InputGroup.Suffix inset="button">
              <Button size="sm" variant="secondary" type="button">
                <Typography as="span" variant="caption-12-medium" color="text">
                  Send OTP
                </Typography>
              </Button>
            </InputGroup.Suffix>
          </InputGroup>
          <Field.Description>
            We will send a one-time passcode to your mobile
          </Field.Description>
        </Field>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const allowance = canvas.getByRole("spinbutton", {
      name: "Daily Allowance",
    })
    await userEvent.type(allowance, "120")
    await expect(allowance).toHaveValue(120)

    const password = canvas.getByLabelText("Password")
    await expect(password).toHaveAttribute("type", "password")
    await userEvent.type(password, "s3cret!")
    await userEvent.click(canvas.getByRole("button", { name: "Show password" }))
    await expect(password).toHaveAttribute("type", "text")
    await expect(password).toHaveValue("s3cret!")
    await userEvent.click(canvas.getByRole("button", { name: "Hide password" }))
    await expect(password).toHaveAttribute("type", "password")

    await expect(
      canvas.getByRole("textbox", { name: "Verification Code" })
    ).toHaveAccessibleDescription(
      "We will send a one-time passcode to your mobile"
    )
  },
}

export const OptionalField: Story = {
  render: () => (
    <div className="max-w-md space-y-6 p-6">
      <Field id="required-sample">
        <Field.Label>Required Field (Default)</Field.Label>
        <Input placeholder="This field is mandatory..." />
        <Field.Description>By default, fields are required</Field.Description>
      </Field>

      <Field id="optional-sample">
        <Field.Label optional>Emergency Contact (Optional)</Field.Label>
        <Input placeholder="Optional secondary contact..." />
        <Field.Description>
          Renders &quot; (optional)&quot; with muted styling automatically
        </Field.Description>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: /Required Field/ })
    ).toBeRequired()
    await expect(
      canvas.getByRole("textbox", { name: /Emergency Contact/ })
    ).toHaveAccessibleName(/\(optional\)/i)
  },
}

export const ValidationWithReactHookForm: Story = {
  render: () => {
    const schema = z.object({
      email: z
        .string()
        .min(1, "Work email is required")
        .email("Please enter a valid work email address")
        .refine(
          (val) => val.endsWith("@krew.dev") || val.endsWith("@company.com"),
          "Email must belong to @krew.dev or @company.com domain"
        ),
      department: z
        .string()
        .min(2, "Department name must be at least 2 characters"),
    })

    type FormValues = z.infer<typeof schema>

    const RHFFormDemo = () => {
      const [submittedData, setSubmittedData] =
        React.useState<FormValues | null>(null)
      const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
      } = useForm<FormValues>({
        resolver: zodResolver(schema),
        mode: "onBlur",
      })

      const onSubmit = (data: FormValues) => {
        setSubmittedData(data)
      }

      return (
        <div className="max-w-md rounded-card border border-border bg-surface p-6 shadow-sm">
          <Typography
            as="h3"
            variant="subhead-16"
            color="text"
            className="mb-4"
          >
            React Hook Form + Zod Integration
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Field id="rhf-email" invalid={Boolean(errors.email)}>
              <Field.Label>Work Email</Field.Label>
              <InputGroup invalid={Boolean(errors.email)}>
                <InputGroup.Prefix>
                  <Icon name="Envelope" size="sm" className="text-text-muted" />
                </InputGroup.Prefix>
                <InputGroup.Input
                  placeholder="employee@krew.dev"
                  {...register("email")}
                />
              </InputGroup>
              {errors.email?.message ? (
                <Field.Error>{errors.email.message}</Field.Error>
              ) : (
                <Field.Description>
                  Must be an active company domain email
                </Field.Description>
              )}
            </Field>

            <Field id="rhf-dept" invalid={Boolean(errors.department)}>
              <Field.Label>Department</Field.Label>
              <Input
                placeholder="e.g. Platform Engineering"
                invalid={Boolean(errors.department)}
                {...register("department")}
              />
              {errors.department?.message ? (
                <Field.Error>{errors.department.message}</Field.Error>
              ) : (
                <Field.Description>
                  Your primary operational division
                </Field.Description>
              )}
            </Field>

            <div className="flex items-center gap-3 pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={isSubmitting}
              >
                <Typography as="span" variant="body-14-medium" color="surface">
                  Submit Application
                </Typography>
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => {
                  reset()
                  setSubmittedData(null)
                }}
              >
                <Typography as="span" variant="body-14-medium" color="text">
                  Reset
                </Typography>
              </Button>
            </div>
          </form>

          {submittedData && (
            <div className="mt-6 rounded-button bg-status-approved-bg p-4 text-status-approved">
              <Typography variant="body-14-medium" color="status-approved">
                Form Successfully Validated &amp; Submitted!
              </Typography>
              <pre className="mt-2 font-mono text-xs">
                {JSON.stringify(submittedData, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )
    }

    return (
      <div className="p-6">
        <RHFFormDemo />
      </div>
    )
  },
  play: async ({ canvas }) => {
    // mode: "onBlur" validates each field as focus leaves it.
    await userEvent.click(canvas.getByRole("textbox", { name: "Work Email" }))
    await userEvent.tab()
    await expect(
      await canvas.findByText("Work email is required")
    ).toBeVisible()
    await expect(
      canvas.getByRole("textbox", { name: "Work Email" })
    ).toHaveAttribute("aria-invalid", "true")

    await userEvent.type(
      canvas.getByRole("textbox", { name: "Work Email" }),
      "alex@gmail.com"
    )
    await userEvent.tab()
    await expect(
      await canvas.findByText(
        "Email must belong to @krew.dev or @company.com domain"
      )
    ).toBeVisible()

    const email = canvas.getByRole("textbox", { name: "Work Email" })
    const submit = canvas.getByRole("button", { name: "Submit Application" })
    await userEvent.clear(email)
    await userEvent.type(email, "alex@krew.dev")
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Department" }),
      "Platform"
    )
    await userEvent.click(submit)
    const success = await canvas.findByText(
      "Form Successfully Validated & Submitted!"
    )
    await expect(success).toBeVisible()
    await expect(
      within(success.parentElement as HTMLElement).getByText(/alex@krew\.dev/)
    ).toBeVisible()

    await userEvent.click(canvas.getByRole("button", { name: "Reset" }))
    await expect(
      canvas.queryByText("Form Successfully Validated & Submitted!")
    ).toBeNull()
  },
}

export const FormWorkflow: Story = {
  render: () => {
    const LeaveApplicationForm = () => {
      const [status, setStatus] = React.useState<
        "idle" | "submitting" | "success"
      >("idle")
      const [reason, setReason] = React.useState("")
      const [days, setDays] = React.useState("3")
      const [approver] = React.useState("sarah.chen@krew.dev")
      const [error, setError] = React.useState<string | null>(null)

      const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!reason.trim()) {
          setError("Please provide a reason for the leave request")
          return
        }
        setError(null)
        setStatus("submitting")
        setTimeout(() => {
          setStatus("success")
        }, 600)
      }

      return (
        <div className="max-w-lg rounded-card border border-border bg-surface p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
            <div>
              <Typography as="h2" variant="heading-20" color="text">
                Apply for Annual Leave
              </Typography>
              <Typography
                as="p"
                variant="caption-12"
                color="text-muted"
                className="mt-1"
              >
                Krew HR Leave &amp; Attendance Workflow
              </Typography>
            </div>
            <Badge variant="info">
              <Badge.Label>Standard Request</Badge.Label>
            </Badge>
          </div>

          {status === "success" ? (
            <div className="space-y-4 rounded-button bg-status-approved-bg p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-status-approved text-white">
                <Icon name="Check" size="md" />
              </div>
              <Typography variant="subhead-16" color="status-approved">
                Leave Request Submitted Successfully!
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                Your manager ({approver}) has been notified for approval.
              </Typography>
              <div className="pt-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setStatus("idle")
                    setReason("")
                  }}
                >
                  <Typography
                    as="span"
                    variant="caption-12-medium"
                    color="text"
                  >
                    Submit Another Request
                  </Typography>
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <Field id="leave-reason" invalid={Boolean(error)}>
                <Field.Label>Reason for Leave</Field.Label>
                <Input
                  placeholder="e.g. Family vacation, personal time..."
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value)
                    if (error) setError(null)
                  }}
                  invalid={Boolean(error)}
                />
                {error ? (
                  <Field.Error>{error}</Field.Error>
                ) : (
                  <Field.Description>
                    Briefly describe the purpose of your time off
                  </Field.Description>
                )}
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field id="leave-days">
                  <Field.Label>Duration</Field.Label>
                  <InputGroup>
                    <InputGroup.Input
                      type="number"
                      value={days}
                      onChange={(e) => setDays(e.target.value)}
                      min={1}
                      max={30}
                    />
                    <InputGroup.Suffix>
                      <Typography variant="caption-12" color="text-muted">
                        days
                      </Typography>
                    </InputGroup.Suffix>
                  </InputGroup>
                  <Field.Description>
                    Remaining quota: 14 days
                  </Field.Description>
                </Field>

                <Field id="leave-approver" readOnly>
                  <Field.Label optional>Approving Lead</Field.Label>
                  <InputGroup readOnly>
                    <InputGroup.Prefix>
                      <Icon name="User" size="sm" className="text-text-muted" />
                    </InputGroup.Prefix>
                    <InputGroup.Input value={approver} readOnly />
                  </InputGroup>
                  <Field.Description>Assigned automatically</Field.Description>
                </Field>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  onClick={() => setReason("")}
                >
                  <Typography
                    as="span"
                    variant="body-14-medium"
                    color="brand-text"
                  >
                    Cancel
                  </Typography>
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={status === "submitting"}
                >
                  <Icon name="CalendarCheck" size={20} />
                  <Typography
                    as="span"
                    variant="body-14-medium"
                    color="surface"
                  >
                    {status === "submitting"
                      ? "Submitting..."
                      : "Confirm & Submit"}
                  </Typography>
                </Button>
              </div>
            </form>
          )}
        </div>
      )
    }

    return (
      <div className="p-6">
        <LeaveApplicationForm />
      </div>
    )
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: /Approving Lead/ })
    ).toHaveValue("sarah.chen@krew.dev")

    // The reason is required, so the browser blocks an empty submit.
    const reason = canvas.getByRole("textbox", { name: "Reason for Leave" })
    await userEvent.click(
      canvas.getByRole("button", { name: /Confirm & Submit/ })
    )
    await expect(reason).toBeInvalid()
    await expect(
      canvas.queryByText("Leave Request Submitted Successfully!")
    ).toBeNull()

    await userEvent.type(reason, "Family vacation")
    await expect(reason).toBeValid()

    const days = canvas.getByRole("spinbutton", { name: "Duration" })
    await userEvent.clear(days)
    await userEvent.type(days, "5")
    await expect(days).toHaveValue(5)

    await userEvent.click(
      canvas.getByRole("button", { name: /Confirm & Submit/ })
    )
    await expect(
      await canvas.findByText("Leave Request Submitted Successfully!")
    ).toBeVisible()

    await userEvent.click(
      canvas.getByRole("button", { name: "Submit Another Request" })
    )
    await expect(
      canvas.getByRole("textbox", { name: "Reason for Leave" })
    ).toHaveValue("")
  },
}

export const MaxLengthCounter: Story = {
  render: () => (
    <div className="max-w-md space-y-4 p-6">
      <Field>
        <Field.Label htmlFor="emp-code">Employee Code</Field.Label>
        <Input
          id="emp-code"
          placeholder="e.g. EMP123"
          maxLength={8}
          showCount
          defaultValue="EMP"
        />
        <Field.Description>Max 8 characters</Field.Description>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Employee Code" })
    await expect(input).toHaveValue("EMP")
    await expect(canvas.getByText("3/8")).toBeVisible()
    await userEvent.type(input, "99999")
    await expect(input).toHaveValue("EMP99999")
    await expect(canvas.getByText("8/8")).toBeVisible()
  },
}
