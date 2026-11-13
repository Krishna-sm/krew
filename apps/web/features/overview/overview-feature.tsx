"use client"

import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Card } from "@krew/ui/components/card"
import { Typography } from "@krew/ui/components/typography"

const HEADER_STRINGS = {
  title: "Organization Overview",
  breadcrumbs: "Home / Workspaces / Attendance & Leaves",
  exportReport: "Export Report",
  addMember: "Add Member",
} as const

const METRICS = [
  {
    key: "workforce",
    description: "Total Workforce",
    value: 142,
    change: "+8% this quarter",
    color: "brand-text" as const,
  },
  {
    key: "present",
    description: "Present Today",
    value: 128,
    change: "90.1% attendance rate",
    color: "status-approved" as const,
  },
  {
    key: "on-leave",
    description: "On Leave",
    value: 9,
    change: "6 planned, 3 unplanned",
    color: "text-muted" as const,
  },
  {
    key: "pending",
    description: "Pending Approvals",
    value: 5,
    change: "Requires HR action",
    color: "status-pending" as const,
  },
] as const

const STREAM_INFO = {
  title: "Recent Activity Stream",
  description: "Live team check-ins, leave approvals, and schedule adjustments",
} as const

interface ActivityItem {
  id: string
  initial: string
  title: string
  description: string
  status: "success" | "neutral"
  badgeLabel: string
}

const RECENT_ACTIVITIES: ActivityItem[] = [
  {
    id: "act-1",
    initial: "A",
    title: "Employee #1001 logged attendance",
    description: "Fingerprint verification at Reception Terminal 1",
    status: "success",
    badgeLabel: "On Time",
  },
  {
    id: "act-2",
    initial: "B",
    title: "Employee #1002 logged attendance",
    description: "Fingerprint verification at Reception Terminal 2",
    status: "neutral",
    badgeLabel: "Verified",
  },
  {
    id: "act-3",
    initial: "C",
    title: "Employee #1003 logged attendance",
    description: "Fingerprint verification at Reception Terminal 3",
    status: "neutral",
    badgeLabel: "Verified",
  },
  {
    id: "act-4",
    initial: "D",
    title: "Employee #1004 logged attendance",
    description: "Fingerprint verification at Reception Terminal 1",
    status: "success",
    badgeLabel: "On Time",
  },
  {
    id: "act-5",
    initial: "E",
    title: "Employee #1005 logged attendance",
    description: "Fingerprint verification at Reception Terminal 2",
    status: "neutral",
    badgeLabel: "Verified",
  },
  {
    id: "act-6",
    initial: "F",
    title: "Employee #1006 logged attendance",
    description: "Fingerprint verification at Reception Terminal 3",
    status: "neutral",
    badgeLabel: "Verified",
  },
  {
    id: "act-7",
    initial: "G",
    title: "Employee #1007 logged attendance",
    description: "Fingerprint verification at Reception Terminal 1",
    status: "success",
    badgeLabel: "On Time",
  },
  {
    id: "act-8",
    initial: "H",
    title: "Employee #1008 logged attendance",
    description: "Fingerprint verification at Reception Terminal 2",
    status: "neutral",
    badgeLabel: "Verified",
  },
  {
    id: "act-9",
    initial: "I",
    title: "Employee #1009 logged attendance",
    description: "Fingerprint verification at Reception Terminal 3",
    status: "neutral",
    badgeLabel: "Verified",
  },
  {
    id: "act-10",
    initial: "J",
    title: "Employee #1010 logged attendance",
    description: "Fingerprint verification at Reception Terminal 1",
    status: "success",
    badgeLabel: "On Time",
  },
  {
    id: "act-11",
    initial: "K",
    title: "Employee #1011 logged attendance",
    description: "Fingerprint verification at Reception Terminal 2",
    status: "neutral",
    badgeLabel: "Verified",
  },
  {
    id: "act-12",
    initial: "L",
    title: "Employee #1012 logged attendance",
    description: "Fingerprint verification at Reception Terminal 3",
    status: "neutral",
    badgeLabel: "Verified",
  },
]

export function OverviewFeature() {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-visible md:overflow-hidden">
      {/* Feature Header */}
      <div className="z-10 flex shrink-0 flex-col gap-3 border-b border-border/70 bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
        <div className="flex flex-col gap-0.5">
          <Typography
            as="h1"
            variant="heading-20"
            color="text"
            className="font-semibold tracking-tight"
          >
            {HEADER_STRINGS.title}
          </Typography>
          <Typography variant="caption-12" color="text-muted">
            {HEADER_STRINGS.breadcrumbs}
          </Typography>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <Button variant="ghost" size="sm">
            {HEADER_STRINGS.exportReport}
          </Button>
          <Button size="sm">{HEADER_STRINGS.addMember}</Button>
        </div>
      </div>

      {/* Feature Content: Scrolls naturally on mobile, isolated scroll container on desktop */}
      <div
        tabIndex={0}
        className="min-h-0 flex-1 space-y-6 overflow-visible p-4 outline-none focus-visible:ring-1 focus-visible:ring-brand/30 sm:p-6 md:overflow-y-auto"
      >
        {/* Metric Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {METRICS.map((metric) => (
            <Card key={metric.key} variant="base" padding="md">
              <Card.Header>
                <Card.Description>{metric.description}</Card.Description>
                <Card.Title>{metric.value}</Card.Title>
              </Card.Header>
              <Card.Content>
                <Typography variant="caption-12" color={metric.color}>
                  {metric.change}
                </Typography>
              </Card.Content>
            </Card>
          ))}
        </div>

        {/* Recent Activity Stream */}
        <Card variant="base" padding="md">
          <Card.Header>
            <Card.Title>{STREAM_INFO.title}</Card.Title>
            <Card.Description>{STREAM_INFO.description}</Card.Description>
          </Card.Header>
          <Card.Content>
            <div className="divide-y divide-border/60">
              {RECENT_ACTIVITIES.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-full bg-brand-soft text-caption-12 font-medium text-brand-text">
                      {item.initial}
                    </div>
                    <div className="flex flex-col">
                      <Typography variant="body-14-medium" color="text">
                        {item.title}
                      </Typography>
                      <Typography variant="caption-12" color="text-muted">
                        {item.description}
                      </Typography>
                    </div>
                  </div>
                  <Badge variant={item.status}>{item.badgeLabel}</Badge>
                </div>
              ))}
            </div>
          </Card.Content>
        </Card>
      </div>
    </div>
  )
}
