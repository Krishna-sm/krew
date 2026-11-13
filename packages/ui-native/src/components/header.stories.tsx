import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"

import { Avatar } from "./avatar"
import { Header } from "./header"

const meta: Meta<typeof Header> = {
  title: "Components/Header",
  component: Header,
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Header>
      <Header.BackButton onPress={() => {}} />
      <Header.Content>
        <Header.Title>Employees</Header.Title>
      </Header.Content>
    </Header>
  ),
}

export const CenteredTitle: Story = {
  render: () => (
    <Header>
      <Header.BackButton onPress={() => {}} />
      <Header.Content>
        <Header.Title alignment="center" subtitle="Organization Directory">
          Directory
        </Header.Title>
      </Header.Content>
      <Header.Actions>
        <Header.Action
          icon="Bell"
          accessibilityLabel="Notifications"
          badge={true}
          onPress={() => {}}
        />
      </Header.Actions>
    </Header>
  ),
}

export const TransparentBackground: Story = {
  render: () => (
    <Header background="none">
      <Header.BackButton onPress={() => {}} />
      <Header.Content>
        <Header.Title>Transparent Header</Header.Title>
      </Header.Content>
    </Header>
  ),
}

export const WithActions: Story = {
  render: () => (
    <Header>
      <Header.BackButton onPress={() => {}} />
      <Header.Content>
        <Header.Title>Directory</Header.Title>
      </Header.Content>
      <Header.Actions>
        <Header.Action
          icon="Search"
          accessibilityLabel="Search"
          onPress={() => {}}
        />
        <Header.Action
          icon="Bell"
          accessibilityLabel="Notifications"
          badge={3}
          onPress={() => {}}
        />
        <Header.Action accessibilityLabel="Profile" onPress={() => {}}>
          <Avatar
            size="sm"
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
            name="Jane Doe"
          />
        </Header.Action>
      </Header.Actions>
    </Header>
  ),
}

export const InteractiveSearchToggle: Story = {
  render: () => {
    const [searchOpen, setSearchOpen] = React.useState(false)
    const [search, setSearch] = React.useState("")

    return (
      <Header>
        <Header.BackButton onPress={() => {}} />

        <Header.Content>
          {searchOpen ? (
            <Header.Search
              value={search}
              onChangeText={setSearch}
              placeholder="Search employees..."
              onClose={() => {
                setSearchOpen(false)
                setSearch("")
              }}
            />
          ) : (
            <Header.Title subtitle="Tap search to toggle">
              Employees
            </Header.Title>
          )}
        </Header.Content>

        {!searchOpen && (
          <Header.Actions>
            <Header.Action
              icon="Search"
              onPress={() => setSearchOpen(true)}
              accessibilityLabel="Search"
            />
            <Header.Action
              icon="Bell"
              onPress={() => {}}
              accessibilityLabel="Notifications"
              badge={true}
            />
          </Header.Actions>
        )}
      </Header>
    )
  },
}
