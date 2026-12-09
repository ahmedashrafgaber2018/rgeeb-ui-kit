import { MailCheck } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../components/ui/button";
import { AuthHeading, FieldError, useCountdown } from "./parts";
import { errorMessage, type ActionResult, type LinkComponentType } from "./types";

export interface CheckEmailNoticeProps {
  email: string;
  /** Primary button, e.g. go to the OTP screen. Hidden when omitted. */
  onContinue?: () => void;
  onResend?: () => Promise<ActionResult | void>;
  /** "Change email" link target. Hidden when omitted. */
  changeEmailHref?: string;
  backHref?: string;
  resendCooldownSeconds?: number;
  LinkComponent?: LinkComponentType;
}

export function CheckEmailNotice({
  email,
  onContinue,
  onResend,
  changeEmailHref,
  backHref = "/login",
  resendCooldownSeconds = 60,
  LinkComponent = "a",
}: CheckEmailNoticeProps) {
  const { t } = useTranslation();
  const resend = useCountdown(onResend ? resendCooldownSeconds : 0);
  const [state, setState] = React.useState<{ busy?: boolean; ok?: string; error?: string }>({});
  const Link = LinkComponent;

  const handleResend = async () => {
    if (!onResend || resend.left > 0) return;
    setState({ busy: true });
    try {
      const res = await onResend();
      if (res && res.status === "error") throw new Error(res.message || t("auth.checkEmail.resendFail"));
      setState({ ok: t("auth.checkEmail.resendSuccess") });
      resend.restart();
    } catch (err) {
      setState({ error: errorMessage(err, t("auth.checkEmail.resendFail")) });
    }
  };

  return (
    <div>
      <AuthHeading
        icon={<MailCheck className="size-7" />}
        title={t("auth.checkEmail.title")}
        subtitle={
          <>
            {t("auth.checkEmail.sentTo")} <bdi className="text-foreground font-semibold">{email}</bdi>
          </>
        }
      />

      <div className="bg-muted/40 flex items-center gap-3 rounded-xl border p-4">
        <div className="bg-primary text-primary-foreground grid size-10 shrink-0 place-items-center rounded-full font-bold">R</div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{t("auth.checkEmail.previewFrom")}</p>
          <p className="text-muted-foreground truncate text-[13px]">{t("auth.checkEmail.previewSubject")}</p>
        </div>
        <span className="text-muted-foreground text-xs">{t("auth.checkEmail.nowLabel")}</span>
      </div>
      <p className="text-muted-foreground mt-4 text-sm leading-relaxed">{t("auth.checkEmail.desc")}</p>

      {onContinue && (
        <Button
          type="button"
          onClick={onContinue}
          className="shadow-primary/25 mt-7 h-14 w-full rounded-xl text-[15.5px] font-semibold shadow-lg"
        >
          {t("auth.checkEmail.continueBtn")}
        </Button>
      )}

      {onResend && (
        <p className="text-muted-foreground mt-6 text-center text-[13.5px]">
          {t("auth.checkEmail.didntReceive")}{" "}
          <button
            type="button"
            onClick={() => void handleResend()}
            disabled={resend.left > 0 || state.busy}
            className="text-primary font-semibold hover:underline disabled:cursor-not-allowed disabled:opacity-60"
          >
            {resend.left > 0 ? `${t("auth.checkEmail.resendIn")} ${resend.left}s` : t("auth.checkEmail.resendCode")}
          </button>
        </p>
      )}
      {state.ok && <p className="text-status-success mt-2 text-center text-[13px] font-medium">{state.ok}</p>}
      <div className="flex justify-center">
        <FieldError>{state.error}</FieldError>
      </div>

      <div className="mt-6 flex items-center justify-center gap-4 text-sm font-semibold">
        {changeEmailHref && (
          <Link href={changeEmailHref} className="text-primary hover:underline">
            {t("auth.checkEmail.changeEmail")}
          </Link>
        )}
        <Link href={backHref} className="text-muted-foreground hover:text-foreground transition-colors">
          {t("auth.checkEmail.backToSignIn")}
        </Link>
      </div>
    </div>
  );
}
