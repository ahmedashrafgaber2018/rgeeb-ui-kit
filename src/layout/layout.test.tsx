import { renderHook, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDeleteDialog, EmptyState, StatCard } from "../components/patterns";
import { PermissionProvider, hasPermission, usePermission } from "../permissions/permissions";
import { renderWithKit } from "../test/render";
import { AppShell, type NavGroup } from "./AppShell";

const NAV: NavGroup[] = [
  {
    id: "main",
    items: [
      { id: "dash", label: "Dashboard", href: "/dashboard" },
      { id: "tickets", label: "Tickets", href: "/dashboard/tickets", permission: "tickets.read" },
      {
        id: "reports",
        label: "Reports",
        children: [
          { id: "daily", label: "Daily", href: "/dashboard/reports/daily" },
          { id: "secret", label: "Secret", href: "/dashboard/reports/secret", permission: "secret.read" },
        ],
      },
    ],
  },
  { id: "admin", label: "Admin", items: [{ id: "settings", label: "Settings", href: "/settings", permission: "admin" }] },
];

function shell(perms: string[], activeHref = "/dashboard/tickets/42", extra: Partial<Parameters<typeof AppShell>[0]> = {}) {
  return renderWithKit(
    <PermissionProvider permissions={perms}>
      <AppShell product="doork" nav={NAV} activeHref={activeHref} {...extra}>
        <p>content</p>
      </AppShell>
    </PermissionProvider>,
  );
}

describe("AppShell", () => {
  it("highlights the longest matching href", () => {
    shell(["*"]);
    const nav = screen.getAllByRole("navigation", { name: "Main navigation" })[0]!;
    expect(within(nav).getByRole("link", { name: "Tickets" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current");
  });

  it("hides items, children and empty groups without permission", () => {
    shell(["dashboard.read"], "/dashboard/reports/daily");
    const nav = screen.getAllByRole("navigation", { name: "Main navigation" })[0]!;
    expect(within(nav).queryByText("Tickets")).not.toBeInTheDocument();
    expect(within(nav).queryByText("Admin")).not.toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: "Daily" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).queryByText("Secret")).not.toBeInTheDocument();
  });

  it("opens the user menu and logs out", async () => {
    const onLogout = vi.fn();
    shell(["*"], "/dashboard", { user: { name: "Ahmed Ashraf", email: "a@rgeeb.com" }, onLogout });
    await userEvent.click(screen.getByRole("button", { name: "Account" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: /Log out|Logout/ }));
    expect(onLogout).toHaveBeenCalledOnce();
  });

  it("collapses the desktop sidebar and remembers it", async () => {
    shell(["*"], "/dashboard", { collapseStorageKey: "test.collapsed" });
    await userEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();
    expect(localStorage.getItem("test.collapsed")).toBe("true");
  });

  it("uses the product's LinkComponent", () => {
    const Link = ({ href, className, children }: { href: string; className?: string; children?: ReactNode }) => (
      <a href={href} className={className} data-router-link="yes">
        {children}
      </a>
    );
    shell(["*"], "/dashboard", { LinkComponent: Link });
    const nav = screen.getAllByRole("navigation", { name: "Main navigation" })[0]!;
    expect(within(nav).getByRole("link", { name: "Dashboard" })).toHaveAttribute("data-router-link", "yes");
  });
});

describe("permissions", () => {
  it("matches resource.action, wildcards and Laravel aliases", () => {
    expect(hasPermission(["tickets.read"], "tickets", "read")).toBe(true);
    expect(hasPermission(["tickets.read"], "tickets", "delete")).toBe(false);
    expect(hasPermission(["tickets.*"], "tickets", "delete")).toBe(true);
    expect(hasPermission(["*"], "anything", "update")).toBe(true);
    expect(hasPermission(["*.read"], "branches", "read")).toBe(true);
    expect(hasPermission(["tickets.store"], "tickets", "create")).toBe(true);
    expect(hasPermission(["tickets_destroy"], "tickets", "delete")).toBe(true);
    expect(hasPermission(["admin.*"], "admin.countries", "read")).toBe(true);
    expect(hasPermission(["tickets"], "tickets", "update")).toBe(true);
  });

  it("usePermission returns a CRUD set", () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <PermissionProvider permissions={["branches.read", "branches.update"]}>{children}</PermissionProvider>
    );
    const { result } = renderHook(() => usePermission("branches"), { wrapper });
    expect(result.current).toEqual({ read: true, create: false, update: true, delete: false, any: true });
  });

  it("super admins pass every check", () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <PermissionProvider permissions={[]} isSuperAdmin>
        {children}
      </PermissionProvider>
    );
    const { result } = renderHook(() => usePermission("x"), { wrapper });
    expect(result.current.delete).toBe(true);
  });
});

describe("patterns", () => {
  it("StatCard and EmptyState render their content", () => {
    renderWithKit(
      <>
        <StatCard label="Waiting" value="12" delta="+3" trend="up" />
        <EmptyState />
      </>,
    );
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("+3")).toHaveClass("text-status-success");
    expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  });

  it("ConfirmDeleteDialog confirms", async () => {
    const onConfirm = vi.fn();
    renderWithKit(<ConfirmDeleteDialog open onOpenChange={vi.fn()} onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
