import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Typography } from "../typography"
import { Sidebar, SidebarProvider } from "./sidebar"

describe("Sidebar (Web)", () => {
  it("renders desktop and mobile navigation with compound subcomponents", () => {
    const html = renderToString(
      <SidebarProvider defaultCollapsed={false} defaultMobileOpen={false}>
        <Sidebar>
          <Sidebar.Header>
            <Sidebar.Brand
              logo={
                <Typography as="span" data-testid="brand-logo">
                  K
                </Typography>
              }
              title="Krew"
              subtitle="Engineering Workspace"
            />
          </Sidebar.Header>
          <Sidebar.Nav>
            <Sidebar.Item label="Dashboard" active />
            <Sidebar.Group label="Projects" defaultOpen>
              <Sidebar.SubItem label="Active" active />
              <Sidebar.SubItem label="Archived" />
            </Sidebar.Group>
            <Sidebar.Item label="Settings" />
          </Sidebar.Nav>
          <Sidebar.Footer>
            <Typography variant="caption-12">v.1.1.1</Typography>
          </Sidebar.Footer>
        </Sidebar>
      </SidebarProvider>
    )

    // Check desktop structure
    expect(html).toContain('data-sidebar="desktop"')
    expect(html).toContain("w-64")
    expect(html).toContain("Krew")
    expect(html).toContain("Engineering Workspace")
    expect(html).toContain("Dashboard")
    expect(html).toContain("Projects")
    expect(html).toContain("Active")
    expect(html).toContain("Archived")
    expect(html).toContain("v.1.1.1")

    // Check mobile drawer structure
    expect(html).toContain('data-sidebar="mobile-drawer"')
    expect(html).toContain('data-testid="sidebar-mobile-backdrop"')
  })

  it("applies collapsed width and brand toggle button when collapsed=true", () => {
    const html = renderToString(
      <SidebarProvider defaultCollapsed={true}>
        <Sidebar>
          <Sidebar.Header>
            <Sidebar.Brand logo={<Typography as="span">K</Typography>} />
          </Sidebar.Header>
          <Sidebar.Nav>
            <Sidebar.Item label="Dashboard" />
          </Sidebar.Nav>
        </Sidebar>
      </SidebarProvider>
    )

    expect(html).toContain("w-16")
    expect(html).toContain("data-collapsed")
    expect(html).toContain('data-sidebar="brand-collapsed-toggle"')
    expect(html).toContain('data-testid="sidebar-collapsed-hover-icon"')
  })

  it("renders trigger buttons for desktop and mobile", () => {
    const html = renderToString(
      <SidebarProvider>
        <Sidebar.Trigger />
      </SidebarProvider>
    )

    expect(html).toContain('data-sidebar="desktop-trigger"')
    expect(html).toContain('data-sidebar="mobile-trigger"')
  })

  it("renders active states on items and sub-items", () => {
    const html = renderToString(
      <SidebarProvider>
        <Sidebar>
          <Sidebar.Nav>
            <Sidebar.Item label="Active Item" active />
            <Sidebar.SubItem label="Active Sub" active />
          </Sidebar.Nav>
        </Sidebar>
      </SidebarProvider>
    )

    expect(html).toContain('aria-current="page"')
    expect(html).toContain("bg-brand-soft")
    expect(html).toContain("text-brand-text")
  })
})
