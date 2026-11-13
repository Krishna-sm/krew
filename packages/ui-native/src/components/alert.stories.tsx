import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { FallenDotIllustration } from "../illustration"
import { Alert, type AlertProps } from "./alert"
import { Button } from "./button"
import { Icon } from "./icon"

const meta = {
  title: "Components/Alert",
  component: Alert,
  args: {
    open: false,
    title: "Alert Title",
    onOpenChange: () => {},
  },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

function AlertDemo({
  triggerText,
  ...props
}: Omit<AlertProps, "open" | "onOpenChange"> & { triggerText: string }) {
  const [open, setOpen] = React.useState(false)

  return (
    <View className="flex-1 items-center justify-center bg-bg p-4">
      <Button onPress={() => setOpen(true)}>{triggerText}</Button>
      <Alert
        {...props}
        open={open}
        onOpenChange={setOpen}
        actions={props.actions?.map((action) => ({
          ...action,
          onPress: () => {
            action.onPress?.()
            setOpen(false)
          },
        }))}
      />
    </View>
  )
}

export const Default: Story = {
  render: () => (
    <AlertDemo
      triggerText="Open Confirmation Alert"
      title="Save Changes?"
      description="Your profile updates will be visible to your team immediately."
      actions={[
        {
          children: "Cancel",
          variant: "secondary",
        },
        {
          children: "Confirm",
          variant: "primary",
        },
      ]}
    />
  ),
}

export const Destructive: Story = {
  render: () => (
    <AlertDemo
      triggerText="Open Destructive Alert"
      brand={
        <View className="size-12 items-center justify-center rounded-full bg-status-rejected-bg">
          <Icon name="WarningCircle" size={24} color="status-rejected" />
        </View>
      }
      title="Delete Leave Application?"
      description="This action cannot be undone. You will need to submit a new application."
      actions={[
        {
          children: "Keep Application",
          variant: "secondary",
        },
        {
          children: "Delete",
          variant: "destructive",
        },
      ]}
    />
  ),
}

export const WithBrandIllustration: Story = {
  render: () => (
    <AlertDemo
      triggerText="Open Illustrated Alert"
      brand={
        <View className="h-20 w-32 items-center justify-center">
          <FallenDotIllustration />
        </View>
      }
      title="Session Expired"
      description="Your session has timed out due to inactivity. Please sign in again to continue."
      actions={[
        {
          children: "Sign In",
          variant: "primary",
        },
      ]}
    />
  ),
}

export const NotDismissible: Story = {
  render: () => (
    <AlertDemo
      triggerText="Open Mandatory Update Alert"
      dismissible={false}
      brand={
        <View className="size-12 items-center justify-center rounded-full bg-brand-soft">
          <Icon name="WarningCircle" size={24} color="brand-text" />
        </View>
      }
      title="Required App Update"
      description="A required security update is available. You must update to the latest version to continue using Krew."
      actions={[
        {
          children: "Update Now",
          variant: "primary",
        },
      ]}
    />
  ),
}

export const MultipleActions: Story = {
  render: () => (
    <AlertDemo
      triggerText="Open Multi-action Alert"
      title="Choose Export Format"
      description="Select the file format for your monthly attendance report."
      actions={[
        {
          children: "Download PDF",
          variant: "secondary",
        },
        {
          children: "Download CSV",
          variant: "secondary",
        },
        {
          children: "Cancel",
          variant: "ghost",
        },
      ]}
    />
  ),
}

export const LongContent: Story = {
  render: () => (
    <AlertDemo
      triggerText="Open Long Content Alert"
      title="Terms of Service & Data Policy Update"
      description="We have recently revised our workplace data retention guidelines. By continuing, you acknowledge that your attendance, check-in geolocation timestamps, and leave records are processed according to company security compliance regulations."
      actions={[
        {
          children: "I Understand",
          variant: "primary",
        },
      ]}
    />
  ),
}
