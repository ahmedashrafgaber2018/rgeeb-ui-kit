import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { Button, type ButtonProps } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { cn } from "../lib/cn";
import { getPasswordStrength, STRENGTH_LABEL_KEYS } from "./validation";

export function AuthHeading({ title, subtitle, icon }: { title: string; subtitle?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="mb-8 space-y-2">
      {icon && (
        <div className="bg-product-accent/12 text-product-accent mb-5 grid size-14 place-items-center rounded-2xl">
          {icon}
        </div>
      )}
      <h1 className="text-foreground text-3xl font-bold tracking-tight">{title}</h1>
      {subtitle && <p className="text-muted-foreground text-[15px] leading-relaxed">{subtitle}</p>}
    </div>
  );
}

export function FieldError({ id, children }: { id?: string; children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="text-destructive mt-1.5 flex items-center gap-1.5 text-[13px] font-medium">
      <AlertCircle className="size-3.5 shrink-0" />
      {children}
    </p>
  );
}

export function FormAlert({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className="border-destructive/30 bg-destructive/10 text-destructive mb-5 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

interface AuthFieldProps extends React.ComponentProps<typeof Input> {
  label: string;
  icon?: React.ReactNode;
  error?: string;
  /** Rendered at the inline end of the label row (e.g. "Forgot password?"). */
  labelAside?: React.ReactNode;
  /** Rendered inside the input at the inline end (e.g. show-password toggle). */
  endAdornment?: React.ReactNode;
}

export const AuthField = React.forwardRef<HTMLInputElement, AuthFieldProps>(
  ({ id: idProp, label, icon, error, labelAside, endAdornment, className, children, ...props }, ref) => {
    const autoId = React.useId();
    const id = idProp ?? autoId;
    const errorId = `${id}-error`;
    return (
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <Label htmlFor={id} className="text-foreground/90 text-sm font-semibold">
            {label}
          </Label>
          {labelAside}
        </div>
        <div className="relative">
          {icon && (
            <span
              className={cn(
                "pointer-events-none absolute inset-y-0 start-4 flex items-center [&_svg]:size-[18px]",
                error ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {icon}
            </span>
          )}
          <Input
            ref={ref}
            id={id}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              "h-13 rounded-xl border-2 border-[var(--auth-input-border)] bg-[var(--auth-input-bg)] text-[15px] font-medium text-foreground shadow-none md:text-[15px]",
              "focus-visible:border-brand-orange focus-visible:ring-brand-orange/20 focus-visible:ring-4",
              icon && "ps-12",
              endAdornment && "pe-12",
              error && "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20",
              className,
            )}
            {...props}
          />
          {endAdornment && <span className="absolute inset-y-0 end-3 flex items-center">{endAdornment}</span>}
        </div>
        <FieldError id={errorId}>{error}</FieldError>
        {children}
      </div>
    );
  },
);
AuthField.displayName = "AuthField";

export const PasswordField = React.forwardRef<HTMLInputElement, Omit<AuthFieldProps, "type" | "endAdornment">>(
  (props, ref) => {
    const { t } = useTranslation();
    const [visible, setVisible] = React.useState(false);
    return (
      <AuthField
        ref={ref}
        type={visible ? "text" : "password"}
        endAdornment={
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setVisible((v) => !v)}
            className="text-muted-foreground hover:text-foreground rounded-md p-1.5 transition-colors"
            aria-label={visible ? t("auth.login.hidePassword") : t("auth.login.showPassword")}
            aria-pressed={visible}
          >
            {visible ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
          </button>
        }
        {...props}
      />
    );
  },
);
PasswordField.displayName = "PasswordField";

const STRENGTH_BAR = ["", "bg-status-danger", "bg-status-warning", "bg-status-success", "bg-status-success"];
const STRENGTH_TEXT = ["", "text-status-danger", "text-status-warning", "text-status-success", "text-status-success"];

export function PasswordStrengthMeter({ password, className }: { password: string; className?: string }) {
  const { t } = useTranslation();
  if (!password) return null;
  const strength = getPasswordStrength(password);
  const label = STRENGTH_LABEL_KEYS[strength];
  return (
    <div className={cn("mt-2.5", className)} aria-live="polite">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((seg) => (
          <div
            key={seg}
            className={cn("h-1.5 flex-1 rounded-full transition-colors", strength >= seg ? STRENGTH_BAR[strength] : "bg-border")}
          />
        ))}
      </div>
      {strength > 0 && label && (
        <p className={cn("mt-1 text-[11px] font-semibold", STRENGTH_TEXT[strength])}>{t(label.key, label.fallback)}</p>
      )}
    </div>
  );
}

export function SubmitButton({ loading, children, className, ...props }: ButtonProps & { loading?: boolean }) {
  return (
    <Button
      type="submit"
      disabled={loading || props.disabled}
      aria-busy={loading || undefined}
      className={cn(
        "h-14 w-full rounded-xl border-0 bg-[linear-gradient(135deg,#f97316_0%,#ea580c_100%)] text-[15.5px] font-bold text-white shadow-[0_8px_24px_rgba(249,115,22,0.38)] transition-all hover:-translate-y-0.5 hover:bg-[linear-gradient(135deg,#f97316_0%,#ea580c_100%)] hover:shadow-[0_14px_32px_rgba(249,115,22,0.48)]",
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="animate-spin" />
      ) : (
        <>
          {children}
          <ArrowRight className="rtl-flip" />
        </>
      )}
    </Button>
  );
}

/** Counts down once per second from `seconds` to 0; `restart()` starts again. */
export function useCountdown(seconds: number) {
  const [left, setLeft] = React.useState(seconds);
  const [run, setRun] = React.useState(0);
  React.useEffect(() => {
    setLeft(seconds);
    if (seconds <= 0) return;
    const id = window.setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [seconds, run]);
  return { left, restart: React.useCallback(() => setRun((r) => r + 1), []) };
}

export function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
