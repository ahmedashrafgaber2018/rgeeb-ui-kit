import { Inbox, Loader2, Search, ShieldAlert, WifiOff, X } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { useOnlineStatus } from "../hooks";
import { cn } from "../lib/cn";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import { Card, CardContent } from "./ui/card";
import { Input } from "./ui/input";

/* ── PageHeader ─────────────────────────────────────────────────────────── */

export interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Buttons at the inline end (stack under the title on mobile). */
  actions?: React.ReactNode;
  /** Small element above the title, e.g. <Breadcrumbs/>. */
  eyebrow?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, description, actions, eyebrow, className }: PageHeaderProps) {
  return (
    <div className={cn("mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="min-w-0 space-y-1">
        {eyebrow}
        <h1 className="text-foreground truncate text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="text-muted-foreground text-sm">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ── StatCard ───────────────────────────────────────────────────────────── */

export interface StatCardProps {
  label: React.ReactNode;
  value: React.ReactNode;
  icon?: React.ReactNode;
  /** e.g. "+12%" — positive/negative colouring via `trend`. */
  delta?: React.ReactNode;
  trend?: "up" | "down" | "neutral";
  hint?: React.ReactNode;
  loading?: boolean;
  className?: string;
}

export function StatCard({ label, value, icon, delta, trend = "neutral", hint, loading, className }: StatCardProps) {
  return (
    <Card className={cn("gap-0 py-0", className)}>
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0 space-y-1.5">
          <p className="text-muted-foreground truncate text-sm font-medium">{label}</p>
          {loading ? (
            <div className="bg-muted h-8 w-24 animate-pulse rounded-md" />
          ) : (
            <p className="text-foreground text-3xl font-bold tracking-tight tabular-nums">{value}</p>
          )}
          {(delta || hint) && (
            <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
              {delta && (
                <bdi
                  dir="ltr"
                  className={cn(
                    "font-semibold",
                    trend === "up" && "text-status-success",
                    trend === "down" && "text-status-danger",
                  )}
                >
                  {delta}
                </bdi>
              )}
              {hint}
            </p>
          )}
        </div>
        {icon && (
          <div className="bg-product-accent/12 text-product-accent grid size-11 shrink-0 place-items-center rounded-xl [&_svg]:size-5">
            {icon}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── EmptyState ─────────────────────────────────────────────────────────── */

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  /** Compact version for cards and tables. */
  size?: "default" | "sm";
}

export function EmptyState({ icon, title, description, action, className, size = "default" }: EmptyStateProps) {
  const { t } = useTranslation();
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        size === "sm" ? "gap-2 px-4 py-8" : "gap-3 px-6 py-16",
        className,
      )}
    >
      <div
        className={cn(
          "bg-product-accent/10 text-product-accent grid place-items-center rounded-2xl",
          size === "sm" ? "size-12 [&_svg]:size-6" : "size-16 [&_svg]:size-8",
        )}
      >
        {icon ?? <Inbox />}
      </div>
      <p className={cn("text-foreground font-semibold", size === "sm" ? "text-sm" : "text-base")}>
        {title ?? t("empty.title")}
      </p>
      <p className="text-muted-foreground max-w-sm text-sm">{description ?? t("empty.description")}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/* ── AccessDenied ───────────────────────────────────────────────────────── */

export function AccessDenied({ title, message }: { title?: string; message?: string }) {
  const { t } = useTranslation();
  return (
    <EmptyState
      icon={<ShieldAlert />}
      title={title ?? t("common.accessDenied")}
      description={message ?? t("common.noPermission")}
      className="min-h-[60vh]"
    />
  );
}

/* ── ConfirmDeleteDialog ────────────────────────────────────────────────── */

export interface ConfirmDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Spinner on the confirm button while the delete is pending. */
  isLoading?: boolean;
}

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  isLoading = false,
}: ConfirmDeleteDialogProps) {
  const { t } = useTranslation();
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title ?? t("common.areYouSure")}</AlertDialogTitle>
          <AlertDialogDescription>{description ?? t("common.deleteConfirm")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:gap-3">
          <AlertDialogCancel disabled={isLoading}>{cancelLabel ?? t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              onConfirm();
            }}
            disabled={isLoading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 gap-2 disabled:opacity-70"
          >
            {isLoading && <Loader2 className="size-4 animate-spin" />}
            {confirmLabel ?? t("common.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/* ── SearchInput ────────────────────────────────────────────────────────── */

export interface SearchInputProps extends Omit<React.ComponentProps<typeof Input>, "onChange" | "value"> {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear?: () => void;
  isSearching?: boolean;
}

export function SearchInput({ value, onChange, onClear, isSearching, placeholder, className, ...props }: SearchInputProps) {
  const { t } = useTranslation();
  return (
    <div className={cn("relative", className)}>
      <span className="text-muted-foreground pointer-events-none absolute inset-y-0 start-3 flex items-center">
        {isSearching ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
      </span>
      <Input
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder ?? t("common.search")}
        className="ps-9 pe-9 [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label={t("common.clear")}
          className="text-muted-foreground hover:text-foreground absolute inset-y-0 end-2 flex items-center rounded p-1"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}

/* ── OfflineBanner ──────────────────────────────────────────────────────── */

export function OfflineBanner({ className }: { className?: string }) {
  const online = useOnlineStatus();
  const { t } = useTranslation();
  if (online) return null;
  return (
    <div
      role="status"
      className={cn(
        "bg-status-warning/15 text-foreground flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium",
        className,
      )}
    >
      <WifiOff className="text-status-warning size-4" />
      {t("common.offline")}
    </div>
  );
}
