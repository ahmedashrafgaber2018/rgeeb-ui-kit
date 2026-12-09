/* ══════════════════════════════════════════════════════════════════════
 * Numbers, Currency & Metric Formatters
 * ══════════════════════════════════════════════════════════════════════ */

/**
 * Safe SAR currency formatter.
 */
export function formatSAR(
  value: number | string | null | undefined,
  { dash = true }: { dash?: boolean } = {},
): string {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return dash ? "—" : "SAR 0.00";
  return `SAR ${n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Safely format numbers with local formatting and fallback.
 */
export function formatNumber(value: number | string | null | undefined, fallback = "0"): string {
  if (value == null || value === "") return fallback;
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return num.toLocaleString();
}

/**
 * Safely format percentages with '%' sign.
 */
export function formatPercent(value: number | string | null | undefined, fallback = "0%"): string {
  if (value == null || value === "") return fallback;
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return `${num}%`;
}

/**
 * Format signed numbers (e.g. +12, -5, 0).
 */
export function formatSignedNumber(val: number | null | undefined): string {
  if (val == null || !Number.isFinite(val)) return "0";
  return val > 0 ? `+${val}` : `${val}`;
}

/**
 * Universal duration formatter.
 * Handles seconds or minutes, supporting MM:SS, detailed text, and localized units.
 */
export function formatDuration(
  value: number | string | null | undefined,
  options?: {
    unit?: "sec" | "min" | "hr";
    isAr?: boolean;
    detailed?: boolean;
  },
): string {
  if (value == null || value === "") return "—";
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return "—";

  const unit = options?.unit ?? "sec";
  const isAr = options?.isAr ?? true;
  const detailed = options?.detailed ?? false;

  // Convert everything to seconds for standard calculation
  const totalSeconds =
    unit === "hr"
      ? Math.round(num * 3600)
      : unit === "min"
        ? Math.round(num * 60)
        : Math.round(num);

  if (detailed) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    if (mins === 0) {
      return isAr ? `${secs} ث` : `${secs}s`;
    }
    return isAr ? `${mins} د ${secs} ث` : `${mins}m ${secs}s`;
  }

  if (unit === "sec") {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  if (unit === "min") {
    return isAr ? `${num} دقيقة` : `${num} min`;
  }

  return isAr ? `${num} ساعة` : `${num} hr`;
}

/** Detailed duration formatter alias (e.g. "2m 45s" or "2 د 45 ث") */
export function formatDurationDetailed(seconds: number, isAr = false): string {
  return formatDuration(seconds, { unit: "sec", detailed: true, isAr });
}

/**
 * Validate and sanitize URLs before rendering in <a href="..."> or window.open
 * Prevents javascript: or data: pseudo-protocols from being executed as XSS vectors (F-M6).
 */
export function safeUrl(u?: string | null): string | undefined {
  if (!u) return undefined;
  try {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://app.rgeeb.com";
    const p = new URL(u, origin);
    return p.protocol === "https:" || p.protocol === "http:" ? p.href : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Format a countdown or elapsed timer in seconds as `M:SS` or `MM:SS`.
 */
export function formatTimer(totalSeconds: number | null | undefined, padMinutes = false): string {
  const s = Math.max(0, Math.floor(totalSeconds ?? 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  const minPart = padMinutes ? String(m).padStart(2, "0") : String(m);
  return `${minPart}:${String(rem).padStart(2, "0")}`;
}

/**
 * Normalizes Eastern Arabic (٠-٩) and Persian (۰-۹) digits to standard ASCII (0-9).
 */
export function normalizeDigits(str: string): string {
  return str
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/**
 * Normalizes Arabic-Indic digits to ASCII and extracts only digits (0-9).
 */
export function extractDigits(raw: string): string {
  return normalizeDigits(raw).replace(/\D/g, "");
}

/**
 * Strips formatting delimiters (spaces, dashes, parentheses, dots, slashes)
 * and normalizes Arabic-Indic digits.
 */
export function sanitizePhoneNumber(phone?: string | null): string {
  if (!phone || typeof phone !== "string") return "";
  const normalized = normalizeDigits(phone.trim());
  return normalized.replace(/[\s\-()./]/g, "");
}

/**
 * Validates whether a phone number string conforms to standard phone number patterns.
 * Supports:
 *  - Saudi Mobile: 05XXXXXXXX (10 digits), 5XXXXXXXX (9 digits), +9665XXXXXXXX, 009665XXXXXXXX, 9665XXXXXXXX
 *  - Saudi Landline & Toll: 01XXXXXXXX, 9200XXXXX, 800XXXXXXX
 *  - International E.164: +[1-9][0-9]{7,14} or 00[1-9][0-9]{7,14} or [1-9][0-9]{7,14}
 * Rejects non-digits, text, punctuation, and out-of-range lengths.
 */
export function isValidPhoneNumber(phone?: string | null): boolean {
  if (!phone || typeof phone !== "string") return false;
  const clean = sanitizePhoneNumber(phone);
  if (!clean) return false;

  // Must only contain optional leading + and digits
  if (!/^\+?\d+$/.test(clean)) return false;

  // 1. Saudi Mobile:
  // Local: 05XXXXXXXX (10 digits) or 5XXXXXXXX (9 digits)
  if (/^(05\d{8}|5\d{8})$/.test(clean)) return true;

  // 2. Saudi Landline / Toll:
  // 01X followed by 7 digits (10 digits total), 9200 followed by 5 digits (9 digits), 800 followed by 7 digits (10 digits)
  if (/^(01[1-9]\d{7}|9200\d{5}|800\d{7})$/.test(clean)) return true;

  // 3. Saudi International prefix (+966, 00966, 966) followed by 5XXXXXXXX (mobile) or 1XXXXXXXX (landline)
  if (/^(\+?966|00966)[15]\d{8}$/.test(clean)) return true;

  // 4. General International numbers starting with +:
  // + followed by country code [1-9] and 7 to 14 digits (total length 8-15 digits after +)
  if (/^\+[1-9]\d{7,14}$/.test(clean)) return true;

  // 5. International starting with 00:
  if (/^00[1-9]\d{7,14}$/.test(clean)) return true;

  // 6. International standard without + prefix (8 to 15 digits, starting with 1-9)
  if (/^[1-9]\d{7,14}$/.test(clean)) return true;

  return false;
}
