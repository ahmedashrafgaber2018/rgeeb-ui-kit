# rgeeb-ui-kit — agent rules

- Package: `@ahmedashrafgaber2018/ui` (moves to `@rgeeb/ui` once the repo is in the `rgeeb` GitHub org).
- Stack: React 19, TypeScript strict, Tailwind CSS v4, Radix/shadcn, tsup, Storybook (Vite), Vitest.
- Source of truth for migrated code: `../rgeeb-saas-frontend` (read only, never edit it).
- No API calls, no services, no `next/*` imports inside `src/`. Navigation and data come in via props
  (`LinkComponent`, `onNavigate`, `onSubmit`, …).
- Colors only from tokens (`bg-primary`, `bg-product-accent`, `text-muted-foreground`, …).
  Never hardcode hex/oklch values inside components.
- RTL: logical classes only (`ms/me/ps/pe/start/end/rounded-s/rounded-e/border-s/border-e`).
  Never `ml/mr/pl/pr/left/right`. ESLint enforces this.
- Every exported component: exported from `src/index.ts`, plus a story that works in
  AR/EN × light/dark × product accent (use the Storybook toolbar).
- Every user-facing string goes through `t()` with keys in both `src/i18n/locales/en.json` and `ar.json`.
- Before finishing any task, all of these must pass:
  `pnpm typecheck && pnpm lint && pnpm i18n:check && pnpm test && pnpm build`
- Add a changeset (`pnpm changeset`) for every change that affects the published package.
