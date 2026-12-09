# @rgeeb/ui — Rgeeb shared UI kit

Brand tokens, themed shadcn/Radix components, auth screens, `AppShell` and i18n (Arabic/English, RTL)
shared by the Rgeeb product frontends (Doork, Voice, Office, …).

> The package is currently published as **`@ahmedashrafgaber2018/ui`** (GitHub Packages requires the
> scope to match the repo owner). It becomes `@rgeeb/ui` once the repo moves to the `rgeeb` GitHub org.
> The examples below use `@rgeeb/ui`; replace the name if you are still on the personal scope.

- No API code: products pass their own callbacks (`onSubmit`, `onVerify2fa`, …).
- No `next/*` imports: navigation comes in through `LinkComponent` / `onSuccess`.
- Every screen works in **AR/EN × light/dark × product accent**.

---

## 1. Install

`.npmrc` in the product repo:

```text
@rgeeb:registry=https://npm.pkg.github.com
```

and once on your machine / in CI (`~/.npmrc` or `NODE_AUTH_TOKEN`), a GitHub token with `read:packages`:

```text
//npm.pkg.github.com/:_authToken=ghp_xxx
```

```bash
pnpm add @rgeeb/ui i18next react-i18next
```

Peer dependencies: `react@19`, `react-dom@19`, `tailwindcss@4`, `i18next`, `react-i18next`.

## 2. Styles (Tailwind v4)

`src/app/globals.css`:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "@rgeeb/ui/tokens.css";
@import "@rgeeb/ui/products.css";

/* REQUIRED: lets Tailwind generate the classes used inside the kit */
@source "../../node_modules/@rgeeb/ui/dist";
```

Copy the logos once: `cp node_modules/@rgeeb/ui/assets/logo-*.png public/`.

> [!NOTE]
> Use `@rgeeb/ui/server` for anything you call in a **server** component (`getThemeInitScript`,
> `getLanguageInitScript`, `cn`, formatters, `hasPermission`). The main entry is `"use client"`.

## 3. Root layout (Next.js App Router)

```tsx
// src/app/layout.tsx
import { getLanguageInitScript, getThemeInitScript } from "@rgeeb/ui/server";
import { Cairo, Inter } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const cairo = Cairo({ subsets: ["arabic"], variable: "--font-cairo" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-product="doork" data-scroll-behavior="smooth" suppressHydrationWarning className={`${inter.variable} ${cairo.variable}`}>
      <head>
        {/* apply saved theme + language before first paint (no flash, no layout flip) */}
        <script dangerouslySetInnerHTML={{ __html: getThemeInitScript({ storageKey: "doork.theme" }) }} />
        <script dangerouslySetInnerHTML={{ __html: getLanguageInitScript({ storageKey: "doork.language" }) }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

```tsx
// src/app/providers.tsx
"use client";
import { createI18n, RgeebProvider } from "@rgeeb/ui";
import en from "@/i18n/en.json"; // product messages, merged over the kit's common.* / auth.*
import ar from "@/i18n/ar.json";

const i18n = createI18n({ resources: { en, ar }, storageKey: "doork.language" });

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <RgeebProvider i18n={i18n} product="doork" themeStorageKey="doork.theme">
      {children}
    </RgeebProvider>
  );
}
```

### SSR and the saved language

`createI18n()` starts in `fallbackLng` so the first client render matches the server HTML, and
`<RgeebProvider>` switches to the saved language right after hydration (the `<head>` script has already
set `dir`, so the layout doesn't flip). To render Arabic directly on the server with no switch, read the
cookie the kit writes and pass it down:

```tsx
// layout.tsx (server)
const lang = (await cookies()).get("doork.language")?.value === "ar" ? "ar" : "en";
// <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}> … <Providers lang={lang}>
// providers.tsx: const i18n = useMemo(() => createI18n({ lng: lang, … }), [lang]);
```

## 4. Login page

```tsx
"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout, LoginForm } from "@rgeeb/ui";
import { authApi } from "@/lib/auth"; // the product's own API

export default function LoginPage() {
  const router = useRouter();
  return (
    <AuthLayout product="doork">
      <LoginForm
        LinkComponent={Link}
        onSubmit={async ({ email, password, remember }) => {
          const res = await authApi.login(email, password, remember);
          return res.requires2fa ? { status: "2fa", challenge: res.challengeToken } : { status: "ok" };
        }}
        onVerify2fa={async ({ challenge, code, remember }) => {
          await authApi.login2fa(challenge, code, remember); // throw → message is shown
          return { status: "ok" };
        }}
        onSuccess={() => router.push("/dashboard")}
        hubContactUrl="https://hub.rgeeb.com/contact"
      />
    </AuthLayout>
  );
}
```

Also available: `OtpForm`, `ForgotPasswordForm`, `CheckEmailNotice`, `ResetPasswordForm` (use it with a custom
`title` for Central Hub invite emails: "Set your password").

## 5. Dashboard layout

```tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppShell, PermissionProvider, type NavGroup } from "@rgeeb/ui";
import { LayoutDashboard, Ticket } from "lucide-react";

const nav: NavGroup[] = [
  {
    id: "main",
    items: [
      { id: "home", label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard /> },
      { id: "tickets", label: "Tickets", href: "/dashboard/tickets", icon: <Ticket />, permission: "tickets.read" },
    ],
  },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, permissions, logout } = useMe(); // the product's own /me
  return (
    <PermissionProvider permissions={permissions} isSuperAdmin={user.isOwner}>
      <AppShell product="doork" nav={nav} activeHref={pathname} user={user} onLogout={logout} LinkComponent={Link}>
        {children}
      </AppShell>
    </PermissionProvider>
  );
}
```

Permissions are `"<resource>.<action>"` strings (`tickets.read`, `tickets.*`, `*`). Laravel actions are
normalised (`index/show → read`, `store → create`, `destroy → delete`). Use `usePermission("tickets")`,
`useCan("tickets.delete")` or `<Can permission="…">`.

## 6. What's inside

| Area | Exports |
| --- | --- |
| Tokens | `tokens.css` (light/dark, `--product-accent`), `products.css` (`data-product="voice|doork|office"`) |
| Components | Button (`accent` variant), Input, Select, Dialog, AlertDialog, Sheet (`start`/`end`), DropdownMenu, Tabs, Table, Card, Badge, Tooltip, Toaster/`toast`, Command, InputOTP, … |
| Patterns | `PageHeader`, `StatCard`, `EmptyState`, `AccessDenied`, `ConfirmDeleteDialog`, `SearchInput`, `OfflineBanner`, `Breadcrumbs` |
| Layout | `AppShell` |
| Auth | `AuthLayout`, `LoginForm`, `OtpForm`, `ForgotPasswordForm`, `CheckEmailNotice`, `ResetPasswordForm`, `PasswordStrengthMeter` |
| Media | `ImageLightbox`, `ClickableThumbnail` (`renderToolbarActions` for product buttons) |
| i18n | `createI18n`, `RgeebProvider`, `LanguageSwitcher`, `useIsAr`, `useDirection`, kit messages in `@rgeeb/ui/locales/*.json` |
| Theme | `ThemeProvider`, `useTheme`, `ThemeToggle`, `getThemeInitScript` |
| Hooks | `useIsMobile`, `useMediaQuery`, `useDebounce`, `useDebounceSearch`, `useLocalStorage`, `useOnlineStatus`, `useNow` |

## 7. Develop

Requires Node 22 (`nvm use`).

```bash
pnpm install
pnpm storybook          # http://localhost:6006 — toolbar: Language / Theme / Product
pnpm test               # Vitest
pnpm typecheck && pnpm lint && pnpm i18n:check && pnpm build
```

Rules for contributors (and agents) are in [AGENTS.md](./AGENTS.md).

## 8. Release

1. `pnpm changeset` in your PR (patch / minor / major + a short note).
2. Merge to `main` → the Release workflow opens a "Version Packages" PR.
3. Merge that PR → the package is published to GitHub Packages.
