import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AuthLayout } from "./AuthLayout";
import { CheckEmailNotice } from "./CheckEmailNotice";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { LoginForm } from "./LoginForm";
import { OtpForm } from "./OtpForm";
import { ResetPasswordForm } from "./ResetPasswordForm";
import type { LoginResult } from "./types";

const wait = (ms = 700) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Mock backend used by the stories:
 * - password "2fa-pass" → asks for a code; code "123456" passes, "000000" = expired.
 * - password "wrong-pass" → error.
 * - anything else → success.
 */
async function mockLogin({ password }: { password: string }): Promise<LoginResult> {
  await wait();
  if (password === "wrong-pass") return { status: "error", message: "Invalid email or password." };
  if (password === "2fa-pass") return { status: "2fa", challenge: "challenge-token", sentTo: "a***@rgeeb.com" };
  return { status: "ok" };
}

async function mockVerify({ code }: { code: string }) {
  await wait();
  if (code === "000000") return { status: "expired" as const };
  return code === "123456" ? { status: "ok" as const } : { status: "error" as const };
}

const meta: Meta = {
  title: "Auth/Screens",
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story, ctx) => (
      <div className="-m-6">
        <AuthLayout product={ctx.globals.product === "core" ? "core" : ctx.globals.product}>
          <Story />
        </AuthLayout>
      </div>
    ),
  ],
};
export default meta;

export const Login: StoryObj = {
  name: "Login (try 2fa-pass / wrong-pass)",
  render: () => (
    <LoginForm
      onSubmit={mockLogin}
      onVerify2fa={mockVerify}
      onResend2fa={async () => wait()}
      onSuccess={fn()}
      hubContactUrl="https://rgeeb.com/contact"
      termsHref="/terms"
      privacyHref="/privacy"
    />
  ),
};

export const Otp: StoryObj = {
  name: "OTP (123456 ok, 000000 expired)",
  render: () => (
    <OtpForm
      sentTo="a***@rgeeb.com"
      onVerify={(code) => mockVerify({ code })}
      onResend={async () => wait()}
      onSuccess={fn()}
      onBack={fn()}
    />
  ),
};

export const ForgotPassword: StoryObj = {
  render: () => <ForgotPasswordForm onSubmit={async () => wait()} />,
};

export const CheckEmail: StoryObj = {
  render: () => (
    <CheckEmailNotice email="ahmed@rgeeb.com" onContinue={fn()} onResend={async () => wait()} changeEmailHref="#" />
  ),
};

export const ResetPassword: StoryObj = {
  render: () => <ResetPasswordForm token="reset-token" email="ahmed@rgeeb.com" onSubmit={async () => wait()} />,
};

export const SetPasswordFromInvite: StoryObj = {
  name: "Set password (Central Hub invite)",
  render: () => (
    <ResetPasswordForm
      token="invite-token"
      email="new.user@customer.com"
      title="Set your password"
      subtitle="Your Rgeeb account manager created an account for you. Choose a password to get started."
      onSubmit={async () => wait()}
    />
  ),
};
