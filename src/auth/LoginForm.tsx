import { Lock, Mail } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { Checkbox } from "../components/ui/checkbox";
import { Label } from "../components/ui/label";
import { OtpForm } from "./OtpForm";
import { AuthField, AuthHeading, FormAlert, PasswordField, SubmitButton } from "./parts";
import { errorMessage, type LinkComponentType, type LoginResult, type LoginValues, type VerifyResult } from "./types";
import { isValidEmail, MIN_PASSWORD_LENGTH } from "./validation";

export interface LoginFormProps {
  /** Call the product's sign-in API. Resolve `{status:"2fa"}` when a second factor is required. */
  onSubmit: (values: LoginValues) => Promise<LoginResult>;
  /** Called after a successful sign-in (including 2FA), e.g. `router.push("/dashboard")`. */
  onSuccess: () => void;
  /**
   * Verify a 2FA code inline (same screen, like core Rgeeb). When omitted, `onRequires2fa` is called instead
   * so the product can navigate to its own OTP page.
   */
  onVerify2fa?: (args: { challenge: string; code: string; remember: boolean }) => Promise<VerifyResult>;
  onResend2fa?: (challenge: string) => Promise<void>;
  onRequires2fa?: (args: { challenge: string; remember: boolean; sentTo?: string }) => void;
  forgotPasswordHref?: string;
  /** "Contact your Rgeeb account manager" link (Central Hub). Hidden when omitted. */
  hubContactUrl?: string;
  termsHref?: string;
  privacyHref?: string;
  LinkComponent?: LinkComponentType;
  defaultEmail?: string;
}

export function LoginForm({
  onSubmit,
  onSuccess,
  onVerify2fa,
  onResend2fa,
  onRequires2fa,
  forgotPasswordHref = "/forgot-password",
  hubContactUrl,
  termsHref,
  privacyHref,
  LinkComponent = "a",
  defaultEmail = "",
}: LoginFormProps) {
  const { t } = useTranslation();
  const [email, setEmail] = React.useState(defaultEmail);
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(false);
  const [errors, setErrors] = React.useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = React.useState(false);
  const [challenge, setChallenge] = React.useState<{ token: string; sentTo?: string } | null>(null);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const passwordRef = React.useRef<HTMLInputElement>(null);
  const Link = LinkComponent;

  /** Sync DOM values from browser password-manager autofill into React state. */
  const syncAutofill = React.useCallback(() => {
    const domEmail = emailRef.current?.value;
    const domPassword = passwordRef.current?.value;
    if (typeof domEmail === "string" && domEmail !== email) {
      setEmail(domEmail);
      if (domEmail) setErrors((p) => ({ ...p, email: undefined }));
    }
    if (typeof domPassword === "string" && domPassword !== password) {
      setPassword(domPassword);
      if (domPassword) setErrors((p) => ({ ...p, password: undefined }));
    }
  }, [email, password]);

  const validate = (currentEmail: string, currentPassword: string) => {
    const next: typeof errors = {};
    if (!isValidEmail(currentEmail)) next.email = t("auth.login.emailError");
    if (currentPassword.length < MIN_PASSWORD_LENGTH) next.password = t("auth.login.passwordError");
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Always read directly from the DOM refs first so browser autofill (saved email + password)
    // is never stale when React's onChange hasn't fired for the autofilled password field.
    const currentEmail = (emailRef.current?.value ?? email).trim();
    const currentPassword = passwordRef.current?.value ?? password;
    if (currentEmail !== email) setEmail(currentEmail);
    if (currentPassword !== password) setPassword(currentPassword);
    if (loading || !validate(currentEmail, currentPassword)) return;
    setLoading(true);
    try {
      const res = await onSubmit({ email: currentEmail, password: currentPassword, remember });
      if (res.status === "ok") {
        onSuccess();
      } else if (res.status === "2fa") {
        if (!res.challenge) throw new Error(t("auth.login.invalidChallenge", "Missing 2FA challenge token from server."));
        if (onVerify2fa) setChallenge({ token: res.challenge, sentTo: res.sentTo });
        else onRequires2fa?.({ challenge: res.challenge, remember, sentTo: res.sentTo });
      } else {
        setErrors({ form: res.message || t("auth.login.signInFailed", "Sign in failed") });
      }
    } catch (err) {
      setErrors({ form: errorMessage(err, t("auth.login.signInFailed", "Sign in failed")) });
    } finally {
      setLoading(false);
    }
  };

  if (challenge && onVerify2fa) {
    return (
      <OtpForm
        sentTo={challenge.sentTo}
        onVerify={(code) => onVerify2fa({ challenge: challenge.token, code, remember })}
        onSuccess={onSuccess}
        onResend={onResend2fa ? () => onResend2fa(challenge.token) : undefined}
        onExpired={(message) => {
          setChallenge(null);
          setErrors({ form: message });
        }}
        onBack={() => setChallenge(null)}
      />
    );
  }

  return (
    <form noValidate method="post" autoComplete="on" onSubmit={(e) => void handleSubmit(e)}>
      <AuthHeading title={t("auth.login.welcome")} subtitle={t("auth.login.subtitle")} />
      <FormAlert>{errors.form}</FormAlert>

      <div className="space-y-5">
        <AuthField
          ref={emailRef}
          id="login-email"
          label={t("auth.login.emailLabel")}
          icon={<Mail />}
          type="email"
          name="email"
          autoComplete="username"
          placeholder={t("auth.login.emailPlaceholder")}
          value={email}
          error={errors.email}
          onAnimationStart={(e) => {
            if (e.animationName === "rgeeb-autofill-start") syncAutofill();
          }}
          onInput={(e) => {
            const v = e.currentTarget.value;
            if (v !== email) setEmail(v);
            // When Chrome autofills a saved email, it also updates the password field right after.
            queueMicrotask(syncAutofill);
          }}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors((p) => ({ ...p, email: undefined }));
            queueMicrotask(syncAutofill);
          }}
        />
        <PasswordField
          ref={passwordRef}
          id="login-password"
          label={t("auth.login.passwordLabel")}
          icon={<Lock />}
          name="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          error={errors.password}
          labelAside={
            forgotPasswordHref ? (
              <Link href={forgotPasswordHref} className="text-brand-orange text-[13px] font-semibold hover:underline">
                {t("auth.login.forgotPassword")}
              </Link>
            ) : undefined
          }
          onAnimationStart={(e) => {
            if (e.animationName === "rgeeb-autofill-start") syncAutofill();
          }}
          onInput={(e) => {
            const v = e.currentTarget.value;
            if (v !== password) setPassword(v);
          }}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors((p) => ({ ...p, password: undefined }));
          }}
        />
        <div className="flex items-center gap-2.5">
          <Checkbox
            id="login-remember"
            checked={remember}
            onCheckedChange={(v) => setRemember(v === true)}
            className="size-5 rounded-[6px]"
          />
          <Label htmlFor="login-remember" className="text-muted-foreground cursor-pointer text-sm font-normal">
            {t("auth.login.rememberMe")}
          </Label>
        </div>
      </div>

      <SubmitButton loading={loading} className="mt-7">
        {t("auth.login.signIn")}
      </SubmitButton>

      {hubContactUrl && (
        <p className="text-muted-foreground mt-6 text-center text-sm">
          {t("auth.login.noAccount")}{" "}
          <a href={hubContactUrl} className="text-primary font-semibold hover:underline" target="_blank" rel="noreferrer">
            {t("auth.login.contactAccountManager")}
          </a>
        </p>
      )}

      {(termsHref || privacyHref) && (
        <p className="text-muted-foreground/80 mt-6 text-center text-xs leading-relaxed">
          {t("auth.login.terms")}{" "}
          {termsHref && (
            <Link href={termsHref} className="underline-offset-2 hover:underline">
              {t("auth.login.termsLink")}
            </Link>
          )}
          {termsHref && privacyHref && ` ${t("auth.login.and")} `}
          {privacyHref && (
            <Link href={privacyHref} className="underline-offset-2 hover:underline">
              {t("auth.login.privacyLink")}
            </Link>
          )}
        </p>
      )}
    </form>
  );
}
