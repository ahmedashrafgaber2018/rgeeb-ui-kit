import { ChevronDown, ChevronRight, LogOut, Menu, PanelLeftClose, PanelLeftOpen, User } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import type { LinkComponentType } from "../auth/types";
import { BrandMark, type ProductId } from "../components/brand/Logo";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { OfflineBanner } from "../components/patterns";
import { ThemeToggle } from "../components/ThemeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "../components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "../components/ui/tooltip";
import { useIsMobile, useLocalStorage } from "../hooks";
import { useDirection } from "../i18n/hooks";
import { cn } from "../lib/cn";
import { getInitials } from "../lib/string";
import { useCanFn } from "../permissions/permissions";

export interface NavItem {
  id: string;
  label: React.ReactNode;
  href?: string;
  icon?: React.ReactNode;
  /** Hidden unless the user has this permission (see PermissionProvider). */
  permission?: string;
  /** Small count/label at the inline end (e.g. unread inbox). */
  badge?: React.ReactNode;
  children?: NavItem[];
}

export interface NavGroup {
  id: string;
  label?: React.ReactNode;
  items: NavItem[];
}

export interface ShellUser {
  name: string;
  email?: string;
  avatarUrl?: string;
  /** Small pill next to the email, e.g. "Admin". */
  role?: React.ReactNode;
}

export interface UserMenuItem {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  href?: string;
  onSelect?: () => void;
}

export interface AppShellProps {
  product: ProductId;
  nav: NavGroup[];
  /** Current pathname; the item with the longest matching href is highlighted. */
  activeHref: string;
  user?: ShellUser;
  onLogout?: () => void;
  /** Extra entries in the avatar menu (profile link is added when `profileHref` is set). */
  userMenuItems?: UserMenuItem[];
  profileHref?: string;
  /** Left side of the top bar after the menu button (e.g. search / command palette trigger). */
  headerStart?: React.ReactNode;
  /** Right side of the top bar, before the language/theme switches (e.g. notifications). */
  headerActions?: React.ReactNode;
  /** Replace the default BrandMark in the sidebar. */
  logo?: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  LinkComponent?: LinkComponentType;
  /** localStorage key for the collapsed state. */
  collapseStorageKey?: string;
  children: React.ReactNode;
  className?: string;
}

function findActiveId(groups: NavGroup[], activeHref: string): string | undefined {
  let best: { id: string; len: number } | undefined;
  const visit = (items: NavItem[]) => {
    for (const item of items) {
      if (item.href) {
        const h = item.href.replace(/\/$/, "") || "/";
        const matches = activeHref === h || (h !== "/" && activeHref.startsWith(`${h}/`));
        if (matches && (!best || h.length > best.len)) best = { id: item.id, len: h.length };
      }
      if (item.children) visit(item.children);
    }
  };
  groups.forEach((g) => visit(g.items));
  return best?.id;
}

function containsId(item: NavItem, id?: string): boolean {
  return !!id && (item.id === id || !!item.children?.some((c) => containsId(c, id)));
}

interface NavListProps {
  groups: NavGroup[];
  activeId?: string;
  collapsed: boolean;
  LinkComponent: LinkComponentType;
  onNavigate?: () => void;
  onExpand?: () => void;
}

function NavList({ groups, activeId, collapsed, LinkComponent: Link, onNavigate, onExpand }: NavListProps) {
  const dir = useDirection();
  const tooltipSide = dir === "rtl" ? "left" : "right";

  const itemClass = (active: boolean) =>
    cn(
      "group/nav relative flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-all duration-150",
      "text-sidebar-foreground/75 hover:bg-sidebar-primary/15 hover:text-sidebar-foreground [&>span_svg]:text-sidebar-foreground/60 hover:[&>span_svg]:text-sidebar-foreground",
      "focus-visible:ring-sidebar-ring outline-none focus-visible:ring-2",
      active &&
        "bg-sidebar-primary/20 font-semibold text-sidebar-primary hover:bg-sidebar-primary/20 hover:text-sidebar-primary [&>span_svg]:text-sidebar-primary",
      collapsed && "justify-center px-0",
    );

  const indicator = (active: boolean) =>
    active && <span aria-hidden className="bg-sidebar-primary absolute inset-y-2 start-0 w-1 rounded-e-full" />;

  const renderLeaf = (item: NavItem, nested = false) => {
    const active = item.id === activeId;
    const content = (
      <>
        {indicator(active && !nested)}
        {item.icon && <span className="shrink-0 [&_svg]:size-[18px]">{item.icon}</span>}
        {!collapsed && <span className="min-w-0 flex-1 truncate text-start">{item.label}</span>}
        {!collapsed && item.badge != null && (
          <span className="bg-product-accent text-product-accent-foreground ms-auto rounded-full px-2 py-0.5 text-[11px] font-semibold">
            {item.badge}
          </span>
        )}
      </>
    );
    const link = item.href ? (
      <Link
        href={item.href}
        className={cn(itemClass(active), nested && "h-9 ps-10 text-[13px]")}
        aria-current={active ? "page" : undefined}
        onClick={onNavigate}
      >
        {content}
      </Link>
    ) : (
      <span className={itemClass(active)}>{content}</span>
    );
    if (!collapsed) return link;
    return (
      <Tooltip>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side={tooltipSide}>{item.label}</TooltipContent>
      </Tooltip>
    );
  };

  const renderParent = (item: NavItem) => {
    const childActive = containsId(item, activeId);
    if (collapsed) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" className={itemClass(childActive)} onClick={onExpand}>
              {indicator(childActive)}
              <span className="shrink-0 [&_svg]:size-[18px]">{item.icon}</span>
            </button>
          </TooltipTrigger>
          <TooltipContent side={tooltipSide}>{item.label}</TooltipContent>
        </Tooltip>
      );
    }
    return (
      <Collapsible defaultOpen={childActive}>
        <CollapsibleTrigger className={cn(itemClass(false), childActive && "text-sidebar-foreground", "group/trigger")}>
          {indicator(childActive)}
          {item.icon && <span className="shrink-0 [&_svg]:size-[18px]">{item.icon}</span>}
          <span className="min-w-0 flex-1 truncate text-start">{item.label}</span>
          <ChevronDown className="size-4 shrink-0 opacity-60 transition-transform group-data-[state=open]/trigger:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent asChild>
          <ul className="mt-0.5 space-y-0.5">
            {item.children?.map((c) => (
              <li key={c.id}>{renderLeaf(c, true)}</li>
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>
    );
  };

  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <div key={group.id}>
          {group.label && !collapsed && (
            <p className="text-sidebar-foreground/45 mb-1.5 px-3 text-[11px] font-semibold tracking-wider uppercase">
              {group.label}
            </p>
          )}
          {group.label && collapsed && <div className="bg-sidebar-border mx-3 mb-2 h-px" />}
          <ul className="space-y-0.5">
            {group.items.map((item) => (
              <li key={item.id}>{item.children?.length ? renderParent(item) : renderLeaf(item)}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export interface BreadcrumbItem {
  label: React.ReactNode;
  href?: string;
}

export function Breadcrumbs({
  items,
  LinkComponent: Link = "a",
  className,
}: {
  items: BreadcrumbItem[];
  LinkComponent?: LinkComponentType;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <nav aria-label={t("shell.breadcrumb")} className={className}>
      <ol className="text-muted-foreground flex flex-wrap items-center gap-1.5 text-sm">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1.5">
              {item.href && !last ? (
                <Link href={item.href} className="hover:text-foreground transition-colors">
                  {item.label}
                </Link>
              ) : (
                <span className={cn(last && "text-foreground font-medium")} aria-current={last ? "page" : undefined}>
                  {item.label}
                </span>
              )}
              {!last && <ChevronRight className="rtl-flip size-3.5 opacity-60" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Product dashboard layout: navy sidebar (collapsible, Sheet on mobile) + sticky top bar.
 * Navigation is data-driven and filtered by PermissionProvider; links use the product's LinkComponent.
 */
export function AppShell({
  product,
  nav,
  activeHref,
  user,
  onLogout,
  userMenuItems = [],
  profileHref,
  headerStart,
  headerActions,
  logo,
  sidebarFooter,
  LinkComponent = "a",
  collapseStorageKey = "rgeeb.sidebar.collapsed",
  children,
  className,
}: AppShellProps) {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const [collapsedPref, setCollapsed] = useLocalStorage(collapseStorageKey, false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const can = useCanFn();
  const dir = useDirection();
  const collapsed = !isMobile && collapsedPref;
  const Link = LinkComponent;

  const groups = React.useMemo(() => {
    const filterItems = (items: NavItem[]): NavItem[] =>
      items
        .filter((i) => can(i.permission))
        .map((i) => (i.children ? { ...i, children: filterItems(i.children) } : i))
        .filter((i) => !i.children || i.children.length > 0 || !!i.href);
    return nav.map((g) => ({ ...g, items: filterItems(g.items) })).filter((g) => g.items.length > 0);
  }, [nav, can]);

  const activeId = findActiveId(groups, activeHref);

  const sidebarBody = (opts: { collapsed: boolean; onNavigate?: () => void }) => (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-16 shrink-0 items-center px-4", opts.collapsed && "justify-center px-0")}>
        {logo ?? <BrandMark product={product} compact={opts.collapsed} className="text-sidebar-foreground" />}
      </div>
      <nav aria-label={t("shell.mainNavigation")} className="flex-1 overflow-y-auto px-3 py-2">
        <NavList
          groups={groups}
          activeId={activeId}
          collapsed={opts.collapsed}
          LinkComponent={LinkComponent}
          onNavigate={opts.onNavigate}
          onExpand={() => setCollapsed(false)}
        />
      </nav>
      {sidebarFooter && !opts.collapsed && <div className="border-sidebar-border border-t p-3">{sidebarFooter}</div>}
    </div>
  );

  const CollapseIcon = (collapsed ? dir === "rtl" : dir !== "rtl") ? PanelLeftClose : PanelLeftOpen;

  return (
    <div className={cn("bg-background flex min-h-dvh", className)}>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "bg-sidebar text-sidebar-foreground border-sidebar-border hidden shrink-0 self-stretch border-e transition-[width] duration-200 md:block",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        <div className="sticky top-0 h-dvh">
          {sidebarBody({ collapsed })}
        </div>
      </aside>

      {/* Mobile sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="start" className="bg-sidebar text-sidebar-foreground w-72 border-none p-0 [&>button]:text-white">
          <SheetTitle className="sr-only">{t("shell.mainNavigation")}</SheetTitle>
          <SheetDescription className="sr-only">{t("shell.mainNavigation")}</SheetDescription>
          {sidebarBody({ collapsed: false, onNavigate: () => setMobileOpen(false) })}
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <OfflineBanner />
        <header className="bg-background/80 sticky top-0 z-30 flex h-16 items-center gap-2 border-b px-3 backdrop-blur sm:px-5">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label={t("shell.openMenu")}
          >
            <Menu className="size-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hidden md:inline-flex"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? t("shell.expandSidebar") : t("shell.collapseSidebar")}
            aria-pressed={collapsed}
          >
            <CollapseIcon className="size-5" />
          </Button>
          {headerStart}
          <div className="flex-1" />
          <div className="flex items-center gap-1">
            {headerActions}
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="hover:bg-accent focus-visible:ring-ring ms-1 flex items-center gap-2 rounded-full p-1 outline-none focus-visible:ring-2 sm:pe-3"
                  aria-label={t("shell.account")}
                >
                  <Avatar className="size-9">
                    {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-40 truncate text-sm font-medium lg:block">{user.name}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="font-normal">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  {user.email && <p className="text-muted-foreground truncate text-xs">{user.email}</p>}
                  {user.role && (
                    <span className="bg-primary/15 text-primary mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold">
                      {user.role}
                    </span>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {profileHref && (
                  <DropdownMenuItem asChild>
                    <Link href={profileHref}>
                      <User /> {t("shell.profile")}
                    </Link>
                  </DropdownMenuItem>
                )}
                {userMenuItems.map((item) =>
                  item.href ? (
                    <DropdownMenuItem key={item.id} asChild>
                      <Link href={item.href}>
                        {item.icon}
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem key={item.id} onSelect={item.onSelect}>
                      {item.icon}
                      {item.label}
                    </DropdownMenuItem>
                  ),
                )}
                {onLogout && (
                  <>
                    {(profileHref || userMenuItems.length > 0) && <DropdownMenuSeparator />}
                    <DropdownMenuItem onSelect={onLogout} className="text-destructive focus:text-destructive">
                      <LogOut /> {t("common.logout")}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </header>
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
