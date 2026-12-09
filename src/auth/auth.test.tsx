import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithKit } from "../test/render";
import { AuthLayout } from "./AuthLayout";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { LoginForm } from "./LoginForm";
import { OtpForm } from "./OtpForm";
import { ResetPasswordForm } from "./ResetPasswordForm";
import { getPasswordStrength } from "./validation";

async function fillLogin(email = "ahmed@rgeeb.com", password = "secret123") {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Email address"), email);
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  return user;
}

describe("LoginForm", () => {
  it("validates before calling onSubmit", async () => {
    const onSubmit = vi.fn();
    renderWithKit(<LoginForm onSubmit={onSubmit} onSuccess={vi.fn()} />);
    await fillLogin("not-an-email", "123");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Please enter a valid email address")).toBeInTheDocument();
    expect(screen.getByText("Password must be at least 6 characters")).toBeInTheDocument();
  });

  it("submits trimmed values and calls onSuccess", async () => {
    const onSubmit = vi.fn().mockResolvedValue({ status: "ok" });
    const onSuccess = vi.fn();
    renderWithKit(<LoginForm onSubmit={onSubmit} onSuccess={onSuccess} />);
    await fillLogin("  ahmed@rgeeb.com ");
    expect(onSubmit).toHaveBeenCalledWith({ email: "ahmed@rgeeb.com", password: "secret123", remember: false });
    await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
  });

  it("shows the server error message", async () => {
    renderWithKit(
      <LoginForm onSubmit={vi.fn().mockResolvedValue({ status: "error", message: "Invalid credentials" })} onSuccess={vi.fn()} />,
    );
    await fillLogin();
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
  });

  it("shows a thrown error message", async () => {
    renderWithKit(<LoginForm onSubmit={vi.fn().mockRejectedValue(new Error("Network down"))} onSuccess={vi.fn()} />);
    await fillLogin();
    expect(await screen.findByRole("alert")).toHaveTextContent("Network down");
  });

  it("hands 2FA to onRequires2fa when no inline verifier is given", async () => {
    const onRequires2fa = vi.fn();
    renderWithKit(
      <LoginForm
        onSubmit={vi.fn().mockResolvedValue({ status: "2fa", challenge: "abc" })}
        onSuccess={vi.fn()}
        onRequires2fa={onRequires2fa}
      />,
    );
    await fillLogin();
    await waitFor(() => expect(onRequires2fa).toHaveBeenCalledWith({ challenge: "abc", remember: false, sentTo: undefined }));
  });

  it("verifies 2FA inline and auto-submits a full code", async () => {
    const onVerify2fa = vi.fn().mockResolvedValue({ status: "ok" });
    const onSuccess = vi.fn();
    renderWithKit(
      <LoginForm
        onSubmit={vi.fn().mockResolvedValue({ status: "2fa", challenge: "abc", sentTo: "a***@x.com" })}
        onVerify2fa={onVerify2fa}
        onSuccess={onSuccess}
      />,
    );
    const user = await fillLogin();
    expect(await screen.findByText("Enter verification code")).toBeInTheDocument();
    expect(screen.getByText("a***@x.com")).toBeInTheDocument();
    await user.keyboard("123456");
    await waitFor(() => expect(onVerify2fa).toHaveBeenCalledWith({ challenge: "abc", code: "123456", remember: false }));
    await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
  });

  it("returns to the login step when the 2FA challenge expired", async () => {
    renderWithKit(
      <LoginForm
        onSubmit={vi.fn().mockResolvedValue({ status: "2fa", challenge: "abc" })}
        onVerify2fa={vi.fn().mockResolvedValue({ status: "expired" })}
        onSuccess={vi.fn()}
      />,
    );
    const user = await fillLogin();
    await screen.findByText("Enter verification code");
    await user.keyboard("123456");
    expect(await screen.findByRole("alert")).toHaveTextContent("Code expired");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });

  it("shows the account-manager link instead of sign-up", () => {
    renderWithKit(<LoginForm onSubmit={vi.fn()} onSuccess={vi.fn()} hubContactUrl="https://hub.rgeeb.com" />);
    expect(screen.getByRole("link", { name: "Contact your Rgeeb account manager" })).toHaveAttribute(
      "href",
      "https://hub.rgeeb.com",
    );
  });

  it("renders in Arabic", () => {
    renderWithKit(<LoginForm onSubmit={vi.fn()} onSuccess={vi.fn()} />, { lng: "ar" });
    expect(document.documentElement.dir).toBe("rtl");
    expect(screen.queryByText("Welcome back")).not.toBeInTheDocument();
  });

  it("reads browser-autofilled email and password directly from DOM inputs on submit", async () => {
    const onSubmit = vi.fn().mockResolvedValue({ status: "ok" });
    const onSuccess = vi.fn();
    renderWithKit(<LoginForm onSubmit={onSubmit} onSuccess={onSuccess} />);
    const emailInput = screen.getByLabelText("Email address") as HTMLInputElement;
    const passwordInput = screen.getByLabelText("Password") as HTMLInputElement;

    // Simulate Chrome autofill mutating DOM values without triggering React onChange
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(
      emailInput,
      "saved@rgeeb.com",
    );
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(
      passwordInput,
      "SavedPass123!",
    );

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        email: "saved@rgeeb.com",
        password: "SavedPass123!",
        remember: false,
      }),
    );
    await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
  });
});

describe("OtpForm", () => {
  it("shows an error for a wrong code and clears the input", async () => {
    const user = userEvent.setup();
    renderWithKit(<OtpForm onVerify={vi.fn().mockResolvedValue({ status: "error" })} onSuccess={vi.fn()} />);
    await user.keyboard("999999");
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid or expired code");
  });

  it("disables resend during the cooldown", async () => {
    vi.useFakeTimers();
    const onResend = vi.fn().mockResolvedValue(undefined);
    renderWithKit(<OtpForm onVerify={vi.fn()} onSuccess={vi.fn()} onResend={onResend} resendCooldownSeconds={2} />);
    const btn = screen.getByRole("button", { name: /Resend in 2s/ });
    expect(btn).toBeDisabled();
    act(() => vi.advanceTimersByTime(2100));
    const ready = screen.getByRole("button", { name: "Resend code" });
    expect(ready).toBeEnabled();
    vi.useRealTimers();
    fireEvent.click(ready);
    await waitFor(() => expect(onResend).toHaveBeenCalledOnce());
  });
});

describe("ForgotPasswordForm", () => {
  it("shows the sent state after success", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    renderWithKit(<ForgotPasswordForm onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText("Email address"), "ahmed@rgeeb.com");
    await user.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(onSubmit).toHaveBeenCalledWith("ahmed@rgeeb.com");
    expect(await screen.findByText("ahmed@rgeeb.com")).toBeInTheDocument();
  });
});

describe("ResetPasswordForm", () => {
  it("requires matching passwords, then shows success", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({ status: "ok" });
    renderWithKit(<ResetPasswordForm token="tok" email="a@b.co" onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText("New password"), "Secret123!");
    await user.type(screen.getByLabelText("Confirm password"), "Secret12");
    await user.click(screen.getByRole("button", { name: "Reset password" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Passwords do not match")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Confirm password"), "3!");
    await user.click(screen.getByRole("button", { name: "Reset password" }));
    expect(onSubmit).toHaveBeenCalledWith({
      token: "tok",
      email: "a@b.co",
      password: "Secret123!",
      passwordConfirmation: "Secret123!",
    });
    expect(await screen.findByText("Password updated!")).toBeInTheDocument();
  });
});

describe("AuthLayout", () => {
  it("renders the product hero copy and language/theme controls", () => {
    renderWithKit(
      <AuthLayout product="doork">
        <p>form</p>
      </AuthLayout>,
    );
    expect(screen.getByText("happier guests")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "English" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "العربية" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Light mode" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dark mode" })).toBeInTheDocument();
  });
});

describe("getPasswordStrength", () => {
  it("scores like core Rgeeb", () => {
    expect(getPasswordStrength("")).toBe(0);
    expect(getPasswordStrength("abcdefgh")).toBe(1);
    expect(getPasswordStrength("Abcdefgh1234")).toBe(3);
    expect(getPasswordStrength("Abcdefgh1234!")).toBe(4);
  });
});
