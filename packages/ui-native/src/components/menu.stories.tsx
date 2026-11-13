import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"

import { Badge } from "./badge"
import { Button } from "./button"
import { Card } from "./card"
import { Icon } from "./icon"
import { Menu } from "./menu"
import { Typography } from "./typography"

const meta = {
  title: "Components/Menu",
  component: Menu,
  args: {
    children: null,
  },
} satisfies Meta<typeof Menu>

export default meta
type Story = StoryObj<typeof meta>

function OverviewDocumentationStory() {
  const [lastAction, setLastAction] = React.useState<string | null>(null)

  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Menu Primitive
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Anchored popup menu with spring entrance animations, auto collision
          detection, grouped sections, dividers, destructive styling, and
          composable custom items.
        </Typography>
      </View>

      <View className="mb-6 flex-row items-center justify-between rounded-card border border-border bg-surface p-3">
        <View className="flex-row items-center gap-2">
          <Typography variant="caption-12-medium" color="text-muted">
            Last Executed:
          </Typography>
          <Typography
            variant="body-14-medium"
            color={lastAction ? "brand-text" : "text-muted"}
          >
            {lastAction ?? "None (tap any item below)"}
          </Typography>
        </View>
        {lastAction ? (
          <Badge variant="success" label="Triggered" />
        ) : (
          <Badge variant="neutral" label="Idle" />
        )}
      </View>

      <Card variant="base" className="mb-6">
        <Card.Header>
          <View className="flex-row items-center justify-between">
            <View className="mr-2 flex-1">
              <Card.Title>Document Actions</Card.Title>
              <Card.Description>
                Standard trigger with common actions, separators, and
                destructive action
              </Card.Description>
            </View>

            <Menu>
              <Menu.Trigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  accessibilityLabel="Document options"
                >
                  <Icon name="DotsThreeVertical" size="sm" />
                </Button>
              </Menu.Trigger>

              <Menu.Content>
                <Menu.Item
                  icon="PencilSimple"
                  onPress={() => setLastAction("Edit Details")}
                >
                  <Menu.ItemLabel>Edit Details</Menu.ItemLabel>
                </Menu.Item>
                <Menu.Item
                  icon="Sparkles"
                  onPress={() => setLastAction("Generate Summary")}
                >
                  <Menu.ItemLabel>Generate Summary</Menu.ItemLabel>
                </Menu.Item>
                <Menu.Item
                  icon="AirplaneTilt"
                  onPress={() => setLastAction("Share Link")}
                >
                  <Menu.ItemLabel>Share Link</Menu.ItemLabel>
                </Menu.Item>

                <Menu.Separator />

                <Menu.Item
                  icon="Lock"
                  onPress={() => setLastAction("Lock Document")}
                >
                  <Menu.ItemLabel>Lock Document</Menu.ItemLabel>
                </Menu.Item>

                <Menu.Separator />

                <Menu.Item
                  icon="XCircle"
                  variant="destructive"
                  onPress={() => setLastAction("Delete Document")}
                >
                  <Menu.ItemLabel>Delete Document</Menu.ItemLabel>
                </Menu.Item>
              </Menu.Content>
            </Menu>
          </View>
        </Card.Header>
        <Card.Content>
          <Typography variant="body-14" color="text-muted">
            Tap the three dots on the top right to open contextual actions for
            this document.
          </Typography>
        </Card.Content>
      </Card>

      <Card variant="base" className="mb-6">
        <Card.Header>
          <View className="flex-row items-center justify-between">
            <View className="mr-2 flex-1">
              <Card.Title>Account & Preferences</Card.Title>
              <Card.Description>
                Sectioned menu with labels, disabled items, and trailing
                accessories
              </Card.Description>
            </View>

            <Menu>
              <Menu.Trigger asChild>
                <Button variant="secondary" size="sm">
                  <Button.Label>Options</Button.Label>
                  <Icon name="CaretDown" size="sm" />
                </Button>
              </Menu.Trigger>

              <Menu.Content>
                <Menu.Group label="Workspace">
                  <Menu.Item
                    icon="House"
                    trailing={
                      <Icon name="CaretRight" size="sm" color="text-muted" />
                    }
                    onPress={() => setLastAction("Navigate: Workspace Home")}
                  >
                    <Menu.ItemLabel>Workspace Home</Menu.ItemLabel>
                  </Menu.Item>
                  <Menu.Item
                    icon="Users"
                    onPress={() => setLastAction("Navigate: Team Members")}
                  >
                    <Menu.ItemLabel>Team Members</Menu.ItemLabel>
                  </Menu.Item>
                </Menu.Group>

                <Menu.Separator />

                <Menu.Group label="Preferences">
                  <Menu.Item
                    icon="Palette"
                    onPress={() => setLastAction("Setting: Theme")}
                  >
                    <Menu.ItemLabel>Appearance</Menu.ItemLabel>
                  </Menu.Item>
                  <Menu.Item
                    icon="BellSimple"
                    onPress={() => setLastAction("Setting: Notifications")}
                  >
                    <Menu.ItemLabel>Notifications</Menu.ItemLabel>
                  </Menu.Item>
                  <Menu.Item
                    icon="Languages"
                    onPress={() => setLastAction("Setting: Language")}
                  >
                    <Menu.ItemLabel>Language</Menu.ItemLabel>
                  </Menu.Item>
                </Menu.Group>

                <Menu.Separator />

                <Menu.Group label="Security">
                  <Menu.Item
                    icon="Lock"
                    disabled
                    onPress={() => setLastAction("2FA (Disabled)")}
                  >
                    <Menu.ItemLabel>Two-Factor Auth</Menu.ItemLabel>
                  </Menu.Item>
                  <Menu.Item
                    icon="LogOut"
                    variant="destructive"
                    onPress={() => setLastAction("Sign Out")}
                  >
                    <Menu.ItemLabel>Sign Out</Menu.ItemLabel>
                  </Menu.Item>
                </Menu.Group>
              </Menu.Content>
            </Menu>
          </View>
        </Card.Header>
        <Card.Content>
          <Typography variant="body-14" color="text-muted">
            Organizes options logically using Menu.Group and Menu.Separator.
          </Typography>
        </Card.Content>
      </Card>

      <Card variant="base" className="mb-6">
        <Card.Header>
          <View className="flex-row items-center justify-between">
            <View className="mr-2 flex-1">
              <Card.Title>Custom Item Nodes</Card.Title>
              <Card.Description>
                Demonstrates passing rich custom ReactNode components directly
                into Menu.Item
              </Card.Description>
            </View>

            <Menu>
              <Menu.Trigger asChild>
                <Button variant="secondary" size="sm">
                  <Button.Label>Custom</Button.Label>
                  <Icon name="Sparkles" size="sm" />
                </Button>
              </Menu.Trigger>

              <Menu.Content>
                <Menu.Item
                  icon="Sparkles"
                  onPress={() => setLastAction("AI Insights")}
                >
                  <View className="flex-1 flex-row items-center justify-between">
                    <Typography variant="body-14" color="text">
                      AI Insights
                    </Typography>
                    <Badge variant="info" label="Pro" />
                  </View>
                </Menu.Item>

                <Menu.Item
                  icon="CheckCircle"
                  onPress={() => setLastAction("Cloud Backup")}
                >
                  <View className="flex-1 flex-row items-center justify-between">
                    <Typography variant="body-14" color="text">
                      Cloud Sync
                    </Typography>
                    <Badge variant="success" label="Active" />
                  </View>
                </Menu.Item>

                <Menu.Separator />

                <Menu.Item
                  icon="Clock"
                  onPress={() => setLastAction("Storage Status")}
                >
                  <View className="flex-col">
                    <Typography variant="body-14" color="text">
                      Storage Usage
                    </Typography>
                    <Typography variant="caption-12" color="text-muted">
                      78% of 10 GB used
                    </Typography>
                  </View>
                </Menu.Item>
              </Menu.Content>
            </Menu>
          </View>
        </Card.Header>
        <Card.Content>
          <Typography variant="body-14" color="text-muted">
            Menu.Item accepts any ReactNode children without conditional
            guesswork, enabling badges, multi-line subtitles, and flexible
            layouts.
          </Typography>
        </Card.Content>
      </Card>
    </ScrollView>
  )
}

export const ReferenceDesign: Story = {
  render: () => <OverviewDocumentationStory />,
}

function AlignmentPlacementsStory() {
  return (
    <View className="flex-1 justify-between bg-bg p-6">
      <View className="flex-row justify-between">
        <Menu>
          <Menu.Trigger asChild>
            <Button variant="secondary" size="sm">
              <Button.Label>Top-Left</Button.Label>
            </Button>
          </Menu.Trigger>
          <Menu.Content>
            <Menu.Item icon="PencilSimple">
              <Menu.ItemLabel>Action 1</Menu.ItemLabel>
            </Menu.Item>
            <Menu.Item icon="Lock">
              <Menu.ItemLabel>Action 2</Menu.ItemLabel>
            </Menu.Item>
          </Menu.Content>
        </Menu>

        <Menu>
          <Menu.Trigger asChild>
            <Button variant="secondary" size="sm">
              <Button.Label>Top-Right</Button.Label>
            </Button>
          </Menu.Trigger>
          <Menu.Content>
            <Menu.Item icon="PencilSimple">
              <Menu.ItemLabel>Action A</Menu.ItemLabel>
            </Menu.Item>
            <Menu.Item icon="Lock">
              <Menu.ItemLabel>Action B</Menu.ItemLabel>
            </Menu.Item>
          </Menu.Content>
        </Menu>
      </View>

      <View className="flex-row justify-between">
        <Menu>
          <Menu.Trigger asChild>
            <Button variant="secondary" size="sm">
              <Button.Label>Bottom-Left</Button.Label>
            </Button>
          </Menu.Trigger>
          <Menu.Content>
            <Menu.Item icon="House">
              <Menu.ItemLabel>Home action</Menu.ItemLabel>
            </Menu.Item>
            <Menu.Separator />
            <Menu.Item icon="XCircle" variant="destructive">
              <Menu.ItemLabel>Delete item</Menu.ItemLabel>
            </Menu.Item>
          </Menu.Content>
        </Menu>

        <Menu>
          <Menu.Trigger asChild>
            <Button variant="secondary" size="sm">
              <Button.Label>Bottom-Right</Button.Label>
            </Button>
          </Menu.Trigger>
          <Menu.Content>
            <Menu.Group label="Settings">
              <Menu.Item icon="Gear">
                <Menu.ItemLabel>Preferences</Menu.ItemLabel>
              </Menu.Item>
              <Menu.Item icon="LogOut">
                <Menu.ItemLabel>Sign out</Menu.ItemLabel>
              </Menu.Item>
            </Menu.Group>
          </Menu.Content>
        </Menu>
      </View>
    </View>
  )
}

export const AlignmentsAndCollision: Story = {
  render: () => <AlignmentPlacementsStory />,
}

function DisabledItemsStory() {
  const [isAdmin, setIsAdmin] = React.useState(false)
  const [lastAction, setLastAction] = React.useState<string | null>(null)

  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Disabled Menu Items
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          MenuItem supports the `disabled` prop to prevent user interaction, dim
          the content, and ignore taps while keeping the menu open.
        </Typography>
      </View>

      <View className="mb-6 gap-4 rounded-card border border-border bg-surface p-4">
        <View className="flex-row items-center justify-between border-b border-border pb-3">
          <Typography variant="heading-20" color="text">
            Admin Permissions Demo
          </Typography>

          <Button
            size="sm"
            variant="secondary"
            onPress={() => setIsAdmin((prev) => !prev)}
          >
            <Button.Label>
              {isAdmin ? "Revoke Admin" : "Grant Admin"}
            </Button.Label>
          </Button>
        </View>

        <View className="flex-row items-center justify-between">
          <Typography
            variant="body-14"
            color="text-muted"
            className="mr-2 flex-1"
          >
            Status: {isAdmin ? "Admin (Enabled)" : "User (Restricted)"}
          </Typography>

          <Menu>
            <Menu.Trigger asChild>
              <Button size="sm" variant="primary">
                <Button.Label>Actions</Button.Label>
              </Button>
            </Menu.Trigger>

            <Menu.Content>
              <Menu.Item
                icon="PencilSimple"
                onPress={() => setLastAction("View Note")}
              >
                <Menu.ItemLabel>View Note</Menu.ItemLabel>
              </Menu.Item>
              <Menu.Item
                icon="Lock"
                disabled={!isAdmin}
                onPress={() => setLastAction("Security Lockdown")}
              >
                <Menu.ItemLabel>Security Lockdown</Menu.ItemLabel>
              </Menu.Item>

              <Menu.Separator />

              <Menu.Item
                icon="XCircle"
                variant="destructive"
                disabled={!isAdmin}
                onPress={() => setLastAction("Delete Record")}
              >
                <Menu.ItemLabel>Delete Record</Menu.ItemLabel>
              </Menu.Item>
            </Menu.Content>
          </Menu>
        </View>

        {lastAction ? (
          <View className="rounded-lg bg-brand-soft p-3">
            <Typography variant="body-14-medium" color="brand-text">
              Action executed: {lastAction}
            </Typography>
          </View>
        ) : null}
      </View>
    </ScrollView>
  )
}

export const DisabledItems: Story = {
  render: () => <DisabledItemsStory />,
}
