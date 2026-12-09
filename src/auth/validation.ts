/**
 * Single source of truth for password-strength scoring (copied from rgeeb-saas-frontend/src/lib/passwordStrength.ts).
 * Web and mobile must use the same rules so a password reads identically everywhere.
 *
 * Scoring (0–4): one point each for
 *   1. length ≥ 8
 *   2. length ≥ 12
 *   3. contains BOTH an uppercase letter AND a digit
 *   4. contains a symbol (non-alphanumeric)
 */
export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

/** Minimum accepted length. The backend accepts 6-char passwords; the meter may still rate them Weak. */
export const MIN_PASSWORD_LENGTH = 6;

export function isPasswordLongEnough(pw: string): boolean {
  return !pw || pw.length >= MIN_PASSWORD_LENGTH;
}

export function getPasswordStrength(pw: string): PasswordStrength {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s as PasswordStrength;
}

export const STRENGTH_LABEL_KEYS: readonly { key: string; fallback: string }[] = [
  { key: "", fallback: "" },
  { key: "auth.login.strengthWeak", fallback: "Weak" },
  { key: "auth.login.strengthFair", fallback: "Fair" },
  { key: "auth.login.strengthGood", fallback: "Good" },
  { key: "auth.login.strengthStrong", fallback: "Strong" },
];

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}
