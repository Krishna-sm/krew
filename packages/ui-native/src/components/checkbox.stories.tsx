import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"

import { Checkbox } from "./checkbox"
import { Typography } from "./typography"

const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

function CheckboxDocumentationScreen() {
  const [isChecked, setIsChecked] = React.useState(true)
  const [isIndeterminate, setIsIndeterminate] = React.useState(false)

  const [teamMembers, setTeamMembers] = React.useState([
    { id: "1", name: "Aarav Sharma", role: "Engineering Lead", checked: true },
    { id: "2", name: "Priya Patel", role: "Product Designer", checked: false },
    { id: "3", name: "Rohan Verma", role: "HR Operations", checked: true },
  ])

  const allSelected = teamMembers.every((m) => m.checked)
  const someSelected = teamMembers.some((m) => m.checked) && !allSelected

  const handleToggleAll = (next: boolean) => {
    setTeamMembers((prev) => prev.map((m) => ({ ...m, checked: next })))
  }

  const handleToggleMember = (id: string, next: boolean) => {
    setTeamMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, checked: next } : m))
    )
  }

  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      {/* Header & Introduction */}
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Checkbox Primitive
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Adheres to docs/design.md §6 Component 11: Form Inputs &amp;
          Selectors. Composition-based checkbox built with React Native
          Pressable, 44px accessible touch targets, and design token styling.
        </Typography>
      </View>

      {/* Core Principles */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Core Principles
          </Typography>
        </View>

        <View className="gap-4">
          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              1. Composable Architecture
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Compose Checkbox with Checkbox.Indicator and Checkbox.Label
              without rigid monolithic prop bundles.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              2. 44px Minimum Touch Area
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Built-in hitSlop={12} ensures accessibility standards are met even
              with a compact 20px visual indicator.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              3. Zero Hardcoded Colors
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Strictly maps to @krew/ui-shared/tokens: bg-surface,
              bg-brand-strong, and border-border.
            </Typography>
          </View>
        </View>
      </View>

      {/* States Matrix */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            States Matrix
          </Typography>
        </View>

        <View className="gap-3">
          <View className="rounded-card border border-border bg-surface p-4">
            <Checkbox
              checked={isChecked}
              onCheckedChange={setIsChecked}
              accessibilityLabel="Interactive checkbox example"
            >
              <Checkbox.Indicator />
              <Checkbox.Label>
                Interactive Toggle ({isChecked ? "Checked" : "Unchecked"})
              </Checkbox.Label>
            </Checkbox>
          </View>

          <View className="rounded-card border border-border bg-surface p-4">
            <Checkbox
              indeterminate={isIndeterminate}
              onCheckedChange={() => setIsIndeterminate(!isIndeterminate)}
            >
              <Checkbox.Indicator />
              <Checkbox.Label>
                Indeterminate State ({isIndeterminate ? "Active" : "Inactive"})
              </Checkbox.Label>
            </Checkbox>
          </View>

          <View className="rounded-card border border-border bg-surface p-4">
            <Checkbox disabled checked={false}>
              <Checkbox.Indicator />
              <Checkbox.Label>Disabled Unchecked (Locked)</Checkbox.Label>
            </Checkbox>
          </View>

          <View className="rounded-card border border-border bg-surface p-4">
            <Checkbox disabled checked={true}>
              <Checkbox.Indicator />
              <Checkbox.Label>Disabled Checked (Locked)</Checkbox.Label>
            </Checkbox>
          </View>
        </View>
      </View>

      {/* Interactive Workflow */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Team Shift Management Workflow
          </Typography>
        </View>

        <View className="rounded-card border border-border bg-surface p-4">
          <View className="border-b border-border pb-3">
            <Checkbox
              checked={allSelected}
              indeterminate={someSelected}
              onCheckedChange={handleToggleAll}
            >
              <Checkbox.Indicator />
              <Checkbox.Label>
                Select All Members (
                {teamMembers.filter((m) => m.checked).length}/
                {teamMembers.length})
              </Checkbox.Label>
            </Checkbox>
          </View>

          <View className="mt-3 gap-3 pl-3">
            {teamMembers.map((member) => (
              <Checkbox
                key={member.id}
                checked={member.checked}
                onCheckedChange={(c) => handleToggleMember(member.id, c)}
              >
                <Checkbox.Indicator />
                <View>
                  <Checkbox.Label>{member.name}</Checkbox.Label>
                  <Typography variant="caption-12" color="text-muted">
                    {member.role}
                  </Typography>
                </View>
              </Checkbox>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

export const Default: Story = {
  render: () => <CheckboxDocumentationScreen />,
}

export const AllStates: Story = {
  render: () => (
    <View className="flex-1 gap-4 bg-bg p-4">
      <Checkbox checked={false}>
        <Checkbox.Indicator />
        <Checkbox.Label>Unchecked Option</Checkbox.Label>
      </Checkbox>
      <Checkbox checked={true}>
        <Checkbox.Indicator />
        <Checkbox.Label>Checked Option</Checkbox.Label>
      </Checkbox>
      <Checkbox indeterminate>
        <Checkbox.Indicator />
        <Checkbox.Label>Indeterminate Option</Checkbox.Label>
      </Checkbox>
      <Checkbox disabled checked={false}>
        <Checkbox.Indicator />
        <Checkbox.Label>Disabled Unchecked</Checkbox.Label>
      </Checkbox>
      <Checkbox disabled checked={true}>
        <Checkbox.Indicator />
        <Checkbox.Label>Disabled Checked</Checkbox.Label>
      </Checkbox>
    </View>
  ),
}
