import type * as React from "react";

/** What a product's sign-in call resolves to. Throwing an Error is also fine: its message is shown. */
export type LoginResult =
  | { status: "ok" }
  | { status: "2fa"; challenge: string; sentTo?: string }
  | { status: "error"; message?: string };

export type VerifyResult = { status: "ok" } | { status: "expired"; message?: string } | { status: "error"; message?: string };

export type ActionResult = { status: "ok" } | { status: "error"; message?: string };

export interface LoginValues {
  email: string;
  password: string;
  remember: boolean;
}

/** Any link component that accepts href (next/link, react-router Link, or a plain "a"). */
export type LinkComponentType = React.ElementType<{ href: string; className?: string; children?: React.ReactNode }>;

/** Normalises thrown errors and `{status:"error"}` results to a message (or the fallback). */
export function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "string" && err) return err;
  return fallback;
}
