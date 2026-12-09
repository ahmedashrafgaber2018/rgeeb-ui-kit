import { KeyRound, Mail, MailCheck } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { AuthField, AuthHeading, FormAlert, SubmitButton } from "./parts";
import { errorMessage, type ActionResult, type LinkComponentType } from "./types";
import { isValidEmail } from "./validation";

export interface ForgotPasswordFormProps {
  /** Ask the product backend to send a reset link. */
  onSubmit: (email: string) => Promise<ActionResult | void>;
  /** Called after the link was sent (e.g. navigate to /check-email). When omitted, a "sent" state is shown inline. */
  onSent?: (email: string) => void;
  backHref?: string;
  LinkComponent?: LinkComponentType;
  defaultEmail?: string;
}

export function ForgotPasswordForm({
  onSubmit,
  onSent,
  backHref = "/login",
  LinkComponent = "a",
  defaultEmail = "",
}: ForgotPasswordFormProps) {
  const { t } = useTranslation();
  const [email, setEmail] = React.useState(defaultEmail);
  const [error, setError] = React.useState("");
  const [formError, setFormError] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [sentTo, setSentTo] = React.useState<string | null>(null);
  const Link = LinkComponent;

  const back = (
    <Link
      href={backHref}
      className="text-muted-foreground hover:text-foreground mt-6 block text-center text-sm font-semibold transition-colors"
    >
      {t("auth.forgotPassword.backToLogin")}
    </Link>
  );

  if (sentTo) {
    return (
      <div>
        <AuthHeading
          icon={<MailCheck className="size-7" />}
          title={t("auth.forgotPassword.sent")}
          subtitle={t("auth.forgotPassword.sentDesc")}
        />
        <p className="bg-muted/50 rounded-xl px-4 py-3 text-sm">
          {t("auth.forgotPassword.sentTo")} <bdi className="font-semibold">{sentTo}</bdi>
        </p>
        {back}
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!isValidEmail(email)) {
      setError(t("auth.forgotPassword.emailError"));
      return;
    }
    setLoading(true);
    setFormError("");
    try {
      const res = await onSubmit(email.trim());
      if (res && res.status === "error") throw new Error(res.message || t("auth.forgotPassword.failToast"));
      if (onSent) onSent(email.trim());
      else setSentTo(email.trim());
    } catch (err) {
      setFormError(errorMessage(err, t("auth.forgotPassword.failToast")));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form noValidate onSubmit={(e) => void handleSubmit(e)}>
      <AuthHeading
        icon={<KeyRound className="size-7" />}
        title={t("auth.forgotPassword.title")}
        subtitle={t("auth.forgotPassword.subtitle")}
      />
      <FormAlert>{formError}</FormAlert>
      <AuthField
        label={t("auth.forgotPassword.emailLabel")}
        icon={<Mail />}
        type="email"
        name="email"
        autoComplete="email"
        autoFocus
        placeholder={t("auth.login.emailPlaceholder")}
        value={email}
        error={error}
        onChange={(e) => {
          setEmail(e.target.value);
          setError("");
        }}
      />
      <SubmitButton loading={loading} className="mt-7">
        {t("auth.forgotPassword.send")}
      </SubmitButton>
      {back}
    </form>
  );
}
