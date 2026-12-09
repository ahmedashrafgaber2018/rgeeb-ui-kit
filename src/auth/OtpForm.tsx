import { ShieldCheck } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../components/ui/input-otp";
import { cn } from "../lib/cn";
import { AuthHeading, FieldError, formatClock, SubmitButton, useCountdown } from "./parts";
import { errorMessage, type ActionResult, type VerifyResult } from "./types";

export interface OtpFormProps {
  /** Verify the 6-digit code. Return `{status:"expired"}` to send the user back (see `onExpired`). */
  onVerify: (code: string) => Promise<VerifyResult>;
  /** Called after a successful verification (e.g. `router.push("/dashboard")`). */
  onSuccess: () => void;
  /** Re-send the code. When omitted, the resend row is hidden. */
  onResend?: () => Promise<ActionResult | void>;
  /** Called when the challenge expired (e.g. return to the login step). */
  onExpired?: (message: string) => void;
  /** "Back to sign in" button. */
  onBack?: () => void;
  /** Masked destination shown under the title, e.g. "a***@rgeeb.com". */
  sentTo?: string;
  /** Seconds until the code expires; shows a countdown. 0 hides it. Default 300. */
  expiresInSeconds?: number;
  /** Seconds before "Resend" is enabled again. Default 60. */
  resendCooldownSeconds?: number;
  length?: number;
  /** Submit automatically when all digits are entered. Default true. */
  autoSubmit?: boolean;
  /** Hide the big heading (when embedded inside another step). */
  hideHeading?: boolean;
}

export function OtpForm({
  onVerify,
  onSuccess,
  onResend,
  onExpired,
  onBack,
  sentTo,
  expiresInSeconds = 300,
  resendCooldownSeconds = 60,
  length = 6,
  autoSubmit = true,
  hideHeading = false,
}: OtpFormProps) {
  const { t } = useTranslation();
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [resending, setResending] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  const expiry = useCountdown(expiresInSeconds);
  const resend = useCountdown(onResend ? resendCooldownSeconds : 0);
  const busy = React.useRef(false);

  const verify = React.useCallback(
    async (value: string) => {
      if (busy.current) return;
      if (value.length < length) {
        setError(t("auth.otp.invalidCode"));
        return;
      }
      busy.current = true;
      setLoading(true);
      setError("");
      try {
        const res = await onVerify(value);
        if (res.status === "ok") {
          onSuccess();
          return;
        }
        const msg = res.message || (res.status === "expired" ? t("auth.otp.expired") : t("auth.otp.wrongCode"));
        if (res.status === "expired" && onExpired) onExpired(msg);
        else setError(msg);
        setCode("");
      } catch (err) {
        setError(errorMessage(err, t("auth.otp.wrongCode")));
        setCode("");
      } finally {
        busy.current = false;
        setLoading(false);
      }
    },
    [length, onVerify, onSuccess, onExpired, t],
  );

  const handleResend = async () => {
    if (!onResend || resend.left > 0) return;
    setResending(true);
    setError("");
    try {
      const res = await onResend();
      if (res && res.status === "error") throw new Error(res.message || t("auth.checkEmail.resendFail"));
      setNotice(t("auth.checkEmail.resendSuccess"));
      resend.restart();
      expiry.restart();
    } catch (err) {
      setError(errorMessage(err, t("auth.checkEmail.resendFail")));
    } finally {
      setResending(false);
    }
  };

  const expired = expiresInSeconds > 0 && expiry.left === 0;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void verify(code);
      }}
    >
      {!hideHeading && (
        <AuthHeading
          icon={<ShieldCheck className="size-7" />}
          title={t("auth.otp.title")}
          subtitle={
            sentTo ? (
              <>
                {t("auth.otp.sentTo")} <bdi className="text-foreground font-semibold">{sentTo}</bdi>
              </>
            ) : (
              t("auth.otp.subtitle")
            )
          }
        />
      )}

      <div className="space-y-3">
        <p className="text-foreground/90 text-sm font-semibold" id="otp-label">
          {t("auth.otp.verificationCode")}
        </p>
        <InputOTP
          maxLength={length}
          value={code}
          onChange={(v) => {
            const digits = v.replace(/\D/g, "");
            setCode(digits);
            setError("");
            setNotice("");
            if (autoSubmit && digits.length === length) void verify(digits);
          }}
          inputMode="numeric"
          pattern="^[0-9]*$"
          autoComplete="one-time-code"
          autoFocus
          disabled={loading || expired}
          aria-labelledby="otp-label"
          containerClassName="justify-between"
        >
          <InputOTPGroup className="w-full justify-between">
            {Array.from({ length }, (_, i) => (
              <InputOTPSlot key={i} index={i} invalid={!!error} />
            ))}
          </InputOTPGroup>
        </InputOTP>
        <FieldError>{error}</FieldError>
        {notice && !error && <p className="text-status-success text-[13px] font-medium">{notice}</p>}
        {expiresInSeconds > 0 && (
          <p className={cn("text-muted-foreground text-[13px]", expiry.left < 60 && "text-destructive font-semibold")}>
            {expired ? t("auth.otp.expired") : `${t("auth.otp.codeExpires")}: ${formatClock(expiry.left)}`}
          </p>
        )}
      </div>

      <SubmitButton loading={loading} disabled={code.length < length || expired} className="mt-7">
        {t("auth.otp.verifyBtn")}
      </SubmitButton>

      {onResend && (
        <p className="text-muted-foreground mt-6 text-center text-[13.5px]">
          {t("auth.otp.didntReceive")}{" "}
          <button
            type="button"
            onClick={() => void handleResend()}
            disabled={resend.left > 0 || resending}
            className="text-primary font-semibold hover:underline disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:no-underline"
          >
            {resend.left > 0 ? `${t("auth.otp.resendIn")} ${resend.left}s` : t("auth.otp.resendCode")}
          </button>
        </p>
      )}

      {onBack && (
        <Button type="button" variant="outline" onClick={onBack} disabled={loading} className="mt-4 h-12 w-full rounded-xl border-2">
          {t("auth.shared.backToLogin")}
        </Button>
      )}
    </form>
  );
}
