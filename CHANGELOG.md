# @ahmedashrafgaber2018/ui

## 0.1.0

### Minor Changes

- Initial release of the Rgeeb shared UI kit:

  - Brand tokens (light/dark) with a per-product accent (`data-product="voice|doork|office"`).
  - 28 themed shadcn/Radix components with RTL fixes (Sheet `start`/`end`, logical spacing, Radix DirectionProvider).
  - API-free auth screens: `AuthLayout`, `LoginForm` (inline 2FA), `OtpForm`, `ForgotPasswordForm`, `CheckEmailNotice`, `ResetPasswordForm`.
  - `AppShell` (collapsible navy sidebar, mobile sheet, permission-filtered nav), page patterns and `ImageLightbox`.
  - `createI18n` + `RgeebProvider` with Arabic/English kit messages; theme and language init scripts.
  - Generic permissions (`PermissionProvider`, `usePermission`, `useCan`, `<Can>`) and shared hooks.
