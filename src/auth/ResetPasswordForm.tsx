import { CheckCircle2, Lock, LockKeyhole, Mail } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../components/ui/button";
import { cn } from "../lib/cn";
import { AuthField, AuthHeading, FormAlert, PasswordField, PasswordStrengthMeter, SubmitButton } from "./parts";
import { errorMessage, type ActionResult, type LinkComponentType } from "./types";
import { isValidEmail, MIN_PASSWORD_LENGTH } from "./validation";

export interface ResetPasswordValues {
  token: string;
  email?: string;
  password: string;
  passwordConfirmation: string;
}

export interface ResetPasswordFormProps {
  /** Token from the reset / invite link (`?token=`). */
  token: string;
  /** Pre-filled email from the link. Pass `askEmail` to show an editable email field instead. */
  email?: string;
  askEmail?: boolean;
  onSubmit: (values: ResetPasswordValues) => Promise<ActionResult | void>;
  /** Called after success (e.g. redirect to /login after a short delay). The success state is shown either way. */
  onSuccess?: () => void;
  signInHref?: string;
  LinkComponent?: LinkComponentType;
  /** Override the heading, e.g. "Set your password" for Central Hub invite emails. */
  title?: string;
  subtitle?: string;
}

export function ResetPasswordForm({
  token,
  email: emailProp = "",
  askEmail = false,
  onSubmit,
  onSuccess,
  signInHref = "/login",
  LinkComponent = "a",
  title,
  subtitle,
}: ResetPasswordFormProps) {
  const { t } = useTranslation();
  const [email, setEmail] = React.useState(emailProp);
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [errors, setErrors] = React.useState<{ email?: string; password?: string; confirm?: string; form?: string }>({});
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const Link = LinkComponent;

  if (done) {
    return (
      <div className="text-center">
        <div className="bg-status-success/12 text-status-success mx-auto mb-5 grid size-16 place-items-center rounded-full">
          <CheckCircle2 className="size-8" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{t("auth.resetPassword.successTitle")}</h1>
        <p className="text-muted-foreground mt-2 text-[15px]">{t("auth.resetPassword.successDesc")}</p>
        <Button asChild className="mt-8 h-14 w-full rounded-xl text-[15.5px] font-semibold">
          <Link href={signInHref}>{t("auth.resetPassword.goToSignIn")}</Link>
        </Button>
      </div>
    );
  }

  const validate = () => {
    const next: typeof errors = {};
    if (askEmail && !isValidEmail(email)) next.email = t("auth.resetPassword.errorEmail");
    if (!token) next.form = t("auth.resetPassword.errorToken");
    if (password.length < MIN_PASSWORD_LENGTH) next.password = t("auth.resetPassword.errorPassword");
    if (confirm !== password) next.confirm = t("auth.resetPassword.errorConfirm");
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || !validate()) return;
    setLoading(true);
    try {
      const res = await onSubmit({
        token,
        email: (askEmail ? email : emailProp).trim() || undefined,
        password,
        passwordConfirmation: confirm,
      });
      if (res && res.status === "error") throw new Error(res.message || t("auth.resetPassword.errorGeneral"));
      setDone(true);
      onSuccess?.();
    } catch (err) {
      setErrors({ form: errorMessage(err, t("auth.resetPassword.errorGeneral")) });
    } finally {
      setLoading(false);
    }
  };

  const matches = confirm.length > 0 && confirm === password;

  return (
    <form noValidate onSubmit={(e) => void handleSubmit(e)}>
      <AuthHeading
        icon={<LockKeyhole className="size-7" />}
        title={title ?? t("auth.resetPassword.title")}
        subtitle={subtitle ?? t("auth.resetPassword.subtitle")}
      />
      <FormAlert>{errors.form}</FormAlert>
      <div className="space-y-5">
        {askEmail ? (
          <AuthField
            label={t("auth.resetPassword.emailLabel")}
            icon={<Mail />}
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            error={errors.email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((p) => ({ ...p, email: undefined }));
            }}
          />
        ) : (
          emailProp && (
            <p className="bg-muted/50 rounded-xl px-4 py-3 text-sm">
              <bdi className="font-semibold">{emailProp}</bdi>
            </p>
          )
        )}
        <PasswordField
          label={t("auth.resetPassword.newPassword")}
          icon={<Lock />}
          name="new-password"
          autoComplete="new-password"
          autoFocus
          value={password}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors((p) => ({ ...p, password: undefined }));
          }}
        >
          <PasswordStrengthMeter password={password} />
        </PasswordField>
        <PasswordField
          label={t("auth.resetPassword.confirmPassword")}
          icon={<Lock />}
          name="confirm-password"
          autoComplete="new-password"
          value={confirm}
          error={errors.confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
            setErrors((p) => ({ ...p, confirm: undefined }));
          }}
        >
          {confirm && !errors.confirm && (
            <p className={cn("mt-1.5 text-[13px] font-medium", matches ? "text-status-success" : "text-status-warning")}>
              {matches ? t("auth.resetPassword.passwordsMatch") : t("auth.resetPassword.passwordsMismatch")}
            </p>
          )}
        </PasswordField>
      </div>
      <SubmitButton loading={loading} className="mt-7">
        {t("auth.resetPassword.submit")}
      </SubmitButton>
      <Link
        href={signInHref}
        className="text-muted-foreground hover:text-foreground mt-6 block text-center text-sm font-semibold transition-colors"
      >
        {t("auth.resetPassword.back")}
      </Link>
    </form>
  );
}
