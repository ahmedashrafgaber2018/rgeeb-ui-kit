export const RGEEB_UI_VERSION = "0.1.0";

// Utilities
export { cn } from "./lib/cn";
export * from "./lib/string";
export * from "./lib/format";
export * from "./lib/date";
export * from "./lib/raw-response";
export * from "./lib/csv";
export * from "./lib/download";
export {
  CACHE_TIMES,
  GC_TIMES,
  POLL_INTERVALS,
  DEFAULT_QUERY_OPTIONS,
  defaultQueryRetry,
} from "./lib/queryDefaults";

// Theme
export {
  ThemeProvider,
  useTheme,
  applyTheme,
  readAppliedTheme,
  getThemeInitScript,
  THEME_STORAGE_KEY,
} from "./theme/ThemeProvider";
export type { Theme, ThemePreference, ThemeContextValue, ThemeProviderProps } from "./theme/ThemeProvider";

// i18n
export {
  createI18n,
  applyLanguage,
  readStoredLanguage,
  getLanguageInitScript,
  getDirection,
  isRtlLanguage,
  mergeMessages,
  kitMessages,
  SUPPORTED_LANGUAGES,
  LANGUAGE_STORAGE_KEY,
} from "./i18n/createI18n";
export type { CreateI18nOptions, Language } from "./i18n/createI18n";
export { useIsAr, useDirection } from "./i18n/hooks";

// Provider
export { RgeebProvider } from "./providers/RgeebProvider";
export type { RgeebProviderProps } from "./providers/RgeebProvider";

// Brand & switches
export { Logo, BrandMark } from "./components/brand/Logo";
export type { LogoProps, BrandMarkProps, ProductId } from "./components/brand/Logo";
export { LanguageSwitcher } from "./components/LanguageSwitcher";
export type { LanguageSwitcherProps } from "./components/LanguageSwitcher";
export { ThemeToggle } from "./components/ThemeToggle";

// UI components (shadcn/Radix, themed with Rgeeb tokens)
export * from "./components/ui/accordion";
export * from "./components/ui/alert";
export * from "./components/ui/alert-dialog";
export * from "./components/ui/avatar";
export * from "./components/ui/badge";
export * from "./components/ui/button";
export * from "./components/ui/card";
export * from "./components/ui/checkbox";
export * from "./components/ui/collapsible";
export * from "./components/ui/command";
export * from "./components/ui/dialog";
export * from "./components/ui/dropdown-menu";
export * from "./components/ui/input";
export * from "./components/ui/label";
export * from "./components/ui/popover";
export * from "./components/ui/progress";
export * from "./components/ui/select";
export * from "./components/ui/separator";
export * from "./components/ui/sheet";
export * from "./components/ui/skeleton";
export * from "./components/ui/slider";
export * from "./components/ui/sonner";
export * from "./components/ui/switch";
export * from "./components/ui/table";
export {
  DataTable,
  ExportCSVButton,
  ExportPDFButton,
  ExportExcelButton,
} from "./components/ui/data-table";
export type { DataTableColumn, DataTableProps, ExportBtnProps } from "./components/ui/data-table";
export { SharedTablePaginated, SharedPagination } from "./components/SharedTablePaginated";
export type {
  SharedTablePaginatedProps,
  SharedPaginationProps,
} from "./components/SharedTablePaginated";
export * from "./components/ui/tabs";
export * from "./components/ui/textarea";
export * from "./components/ui/tooltip";
export * from "./components/ui/input-otp";
export { toast } from "sonner";

// Auth screens (no API code: products pass their own callbacks)
export { AuthLayout, AuthHero, ShieldIllustration } from "./auth/AuthLayout";
export type { AuthLayoutProps, AuthHeroProps } from "./auth/AuthLayout";
export { LoginForm } from "./auth/LoginForm";
export type { LoginFormProps } from "./auth/LoginForm";
export { OtpForm } from "./auth/OtpForm";
export type { OtpFormProps } from "./auth/OtpForm";
export { ForgotPasswordForm } from "./auth/ForgotPasswordForm";
export type { ForgotPasswordFormProps } from "./auth/ForgotPasswordForm";
export { CheckEmailNotice } from "./auth/CheckEmailNotice";
export type { CheckEmailNoticeProps } from "./auth/CheckEmailNotice";
export { ResetPasswordForm } from "./auth/ResetPasswordForm";
export type { ResetPasswordFormProps, ResetPasswordValues } from "./auth/ResetPasswordForm";
export { AuthField, PasswordField, PasswordStrengthMeter, SubmitButton, AuthHeading, FormAlert, FieldError } from "./auth/parts";
export {
  getPasswordStrength,
  isPasswordLongEnough,
  isValidEmail,
  MIN_PASSWORD_LENGTH,
  STRENGTH_LABEL_KEYS,
} from "./auth/validation";
export type { PasswordStrength } from "./auth/validation";
export type { LoginResult, VerifyResult, ActionResult, LoginValues, LinkComponentType } from "./auth/types";

// Layout
export { AppShell, Breadcrumbs } from "./layout/AppShell";
export type { AppShellProps, NavItem, NavGroup, ShellUser, UserMenuItem, BreadcrumbItem } from "./layout/AppShell";

// Page patterns
export {
  PageHeader,
  StatCard,
  EmptyState,
  AccessDenied,
  ConfirmDeleteDialog,
  SearchInput,
  OfflineBanner,
} from "./components/patterns";
export type {
  PageHeaderProps,
  StatCardProps,
  EmptyStateProps,
  ConfirmDeleteDialogProps,
  SearchInputProps,
} from "./components/patterns";

// Media & Rich Controls
export { ImageLightbox, ClickableThumbnail, lightboxSlideSrc } from "./components/ImageLightbox";
export type { LightboxImage, ImageLightboxProps, ClickableThumbnailProps } from "./components/ImageLightbox";
export {
  AsyncPaginatedSelect,
  AuthPaginatedSelect,
  PaginatedSelect,
  shouldCloseMenuOnScroll,
} from "./components/AsyncPaginatedSelect";
export type {
  SelectOption,
  PaginatedSelectFetcher,
  AuthPaginatedSelectProps,
  AsyncPaginatedSelectProps,
} from "./components/AsyncPaginatedSelect";
export { TruncatedTooltip } from "./components/TruncatedTooltip";
export type { TruncatedTooltipProps } from "./components/TruncatedTooltip";

// Permissions
export { PermissionProvider, usePermission, useCan, useCanFn, Can, hasPermission } from "./permissions/permissions";
export type { PermissionSet, PermissionAction, PermissionProviderProps } from "./permissions/permissions";

// Hooks
export {
  useMediaQuery,
  useIsMobile,
  useDebounce,
  useDebounceSearch,
  useLocalStorage,
  useOnlineStatus,
  useNow,
} from "./hooks";
