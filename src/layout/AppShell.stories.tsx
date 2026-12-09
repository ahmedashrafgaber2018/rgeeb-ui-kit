import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  BarChart3,
  Bell,
  Building2,
  LayoutDashboard,
  ListOrdered,
  MonitorPlay,
  Plus,
  QrCode,
  Settings,
  Ticket,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ClickableThumbnail } from "../components/ImageLightbox";
import { EmptyState, PageHeader, SearchInput, StatCard } from "../components/patterns";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { PermissionProvider } from "../permissions/permissions";
import { AppShell, Breadcrumbs, type NavGroup } from "./AppShell";

function useNav(): NavGroup[] {
  const { i18n } = useTranslation();
  const ar = i18n.language === "ar";
  const L = (en: string, a: string) => (ar ? a : en);
  return [
    {
      id: "main",
      items: [
        { id: "dashboard", label: L("Dashboard", "لوحة التحكم"), href: "/dashboard", icon: <LayoutDashboard /> },
        { id: "queue", label: L("Live queue", "الطابور المباشر"), href: "/dashboard/queue", icon: <ListOrdered />, badge: 12 },
        { id: "tickets", label: L("Tickets", "التذاكر"), href: "/dashboard/tickets", icon: <Ticket />, permission: "tickets.read" },
        { id: "boards", label: L("Display boards", "شاشات العرض"), href: "/dashboard/boards", icon: <MonitorPlay /> },
      ],
    },
    {
      id: "insights",
      label: L("Insights", "التحليلات"),
      items: [
        {
          id: "reports",
          label: L("Reports", "التقارير"),
          icon: <BarChart3 />,
          children: [
            { id: "r-daily", label: L("Daily", "يومي"), href: "/dashboard/reports/daily" },
            { id: "r-branches", label: L("By branch", "حسب الفرع"), href: "/dashboard/reports/branches" },
          ],
        },
      ],
    },
    {
      id: "settings",
      label: L("Settings", "الإعدادات"),
      items: [
        { id: "branches", label: L("Branches", "الفروع"), href: "/dashboard/branches", icon: <Building2 /> },
        { id: "qr", label: L("QR stickers", "ملصقات QR"), href: "/dashboard/qr", icon: <QrCode /> },
        { id: "team", label: L("Team", "الفريق"), href: "/dashboard/team", icon: <Users />, permission: "team.read" },
        { id: "settings", label: L("Settings", "الإعدادات"), href: "/dashboard/settings", icon: <Settings />, permission: "admin" },
      ],
    },
  ];
}

const PHOTOS = [
  "https://picsum.photos/id/1011/1200/800",
  "https://picsum.photos/id/1025/1200/800",
  "https://broken.example/missing.jpg",
];

function Dashboard({ permissions }: { permissions: string[] }) {
  const nav = useNav();
  const [active, setActive] = useState("/dashboard/queue");
  const [q, setQ] = useState("");
  return (
    <PermissionProvider permissions={permissions}>
      <AppShell
        product="doork"
        nav={nav}
        activeHref={active}
        user={{ name: "Ahmed Ashraf", email: "ahmed@rgeeb.com", role: "Admin" }}
        onLogout={() => alert("logout")}
        profileHref="#profile"
        headerActions={
          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell className="size-5" />
          </Button>
        }
        LinkComponent={({ href, className, children }) => (
          <a
            href={href}
            className={className}
            onClick={(e) => {
              e.preventDefault();
              setActive(href);
            }}
          >
            {children}
          </a>
        )}
      >
        <PageHeader
          eyebrow={<Breadcrumbs items={[{ label: "Doork", href: "#" }, { label: "Live queue" }]} />}
          title="Live queue"
          description="Riyadh — Olaya branch"
          actions={
            <>
              <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} className="w-56" />
              <Button>
                <Plus /> New ticket
              </Button>
            </>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Waiting" value="12" icon={<ListOrdered />} delta="+3" trend="down" hint="vs last hour" />
          <StatCard label="Served today" value="248" icon={<Ticket />} delta="+18%" trend="up" hint="vs yesterday" />
          <StatCard label="Avg. wait" value="6m 40s" icon={<BarChart3 />} />
          <StatCard label="Counters open" value="4 / 6" icon={<MonitorPlay />} loading />
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Snapshots</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-3">
              {PHOTOS.map((src, i) => (
                <ClickableThumbnail
                  key={src}
                  src={src}
                  images={PHOTOS.map((s) => ({ src: s }))}
                  currentIndex={i}
                  className="h-20 w-28"
                  renderToolbarActions={() => (
                    <button type="button" className="me-2 self-center rounded-md bg-white/10 px-2.5 py-1 text-xs text-white">
                      Product action
                    </button>
                  )}
                />
              ))}
            </CardContent>
          </Card>
          <Card>
            <EmptyState title="No tickets on hold" description="Tickets you put on hold will show up here." size="sm" />
          </Card>
        </div>
      </AppShell>
    </PermissionProvider>
  );
}

const meta: Meta<typeof Dashboard> = {
  title: "Layout/AppShell",
  component: Dashboard,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="-m-6">
        <Story />
      </div>
    ),
  ],
};
export default meta;

export const Admin: StoryObj<typeof Dashboard> = { args: { permissions: ["*"] } };
export const LimitedStaff: StoryObj<typeof Dashboard> = {
  name: "Limited staff (tickets/team/settings hidden)",
  args: { permissions: ["queue.read"] },
};
