import { isRtlLang } from "./string";

/* ══════════════════════════════════════════════════════════════════════
 * Date & Time Helpers (System Standard)
 *
 * The whole product shows Saudi time (Asia/Riyadh, UTC+3), whatever the time zone
 * of the browser. The API sends two shapes and both are read the same way here:
 *   - "2026-11-23 17:09:54" (no zone): wall clock in Saudi time, as stored;
 *   - "2026-11-23T14:09:54.000000Z" (or any offset): an absolute instant.
 * `parseUTCDate` turns either into the right instant and every formatter below
 * prints it in Saudi time, so the two shapes of the same moment read the same.
 * ══════════════════════════════════════════════════════════════════════ */

/**
 * Format a Date as YYYY-MM-DD in UTC.
 * Ensures consistent date boundaries regardless of local client timezone.
 */
export function toUTCISODate(date: Date = new Date()): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return "";
  }
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Format a Date or string as YYYY-MM-DD in Saudi Arabia Time (Asia/Riyadh, UTC+3).
 */
export function toRiyadhISODate(date: Date | string | number | null = new Date()): string {
  const d = date instanceof Date ? date : parseUTCDate(date);
  if (!d || Number.isNaN(d.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** Today's date as a Saudi Arabia (Asia/Riyadh) YYYY-MM-DD string. */
export function todayRiyadhISO(): string {
  return toRiyadhISODate(new Date());
}

/** Formats a calendar Date instance as YYYY-MM-DD based on calendar day */
export function toLocalISODate(date: Date): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return "";
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Today's date as a UTC YYYY-MM-DD string. */
export function todayUTCISO(): string {
  return toUTCISODate(new Date());
}

/**
 * Today's business date (Saudi time). It used to be the UTC date, which is still
 * yesterday between 00:00 and 03:00 in Saudi Arabia.
 */
export function todayLocalISO(): string {
  return todayRiyadhISO();
}

/**
 * Full ISO UTC timestamp string (e.g., 2026-09-08T18:45:00.000Z).
 */
export function toUTCISOString(date: Date = new Date()): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return new Date().toISOString();
  }
  return date.toISOString();
}

/** Clamp a Date so it is never after today in UTC. */
export function clampToToday(date: Date): Date {
  const now = new Date();
  return date.getTime() > now.getTime() ? now : date;
}

/** Clamp a YYYY-MM-DD string so it is never after today's date in Saudi time. */
export function clampISODateToToday(iso: string): string {
  const today = todayRiyadhISO();
  return iso > today ? today : iso;
}

/**
 * Shift a YYYY-MM-DD ISO calendar date by `deltaDays`.
 * Uses UTC noon so DST and local timezone offsets never cause off-by-one rollovers.
 */
export function shiftIsoDays(iso: string, deltaDays: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

export const APP_TIMEZONE = "Asia/Riyadh"; // UTC+3 (Saudi Arabia Standard Time)

/** Offset of APP_TIMEZONE. Saudi Arabia has no daylight saving time, so it is fixed. */
const APP_TIMEZONE_OFFSET = "+03:00";

/**
 * Zone used by the display helpers below: Saudi time. A screen never needs to pass a
 * zone; a string without one is read as Saudi wall clock by `parseUTCDate`, so it is
 * shown exactly as the API returned it, and a string with a zone is converted.
 */
export const DEFAULT_DISPLAY_TIMEZONE = APP_TIMEZONE;

/**
 * Hour of day (0-23) of `date` in the given IANA time zone (defaults to Saudi time).
 */
export function getHourInTimeZone(date: Date, timeZone: string = DEFAULT_DISPLAY_TIMEZONE): number {
  const hourPart = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    hourCycle: "h23",
  })
    .formatToParts(date)
    .find((p) => p.type === "hour")?.value;
  return Number(hourPart) % 24;
}

/** Hour (0-23) and minute of `date` on the clock of a time zone (Saudi time by default). */
export function getClockInTimeZone(
  date: Date,
  timeZone: string = DEFAULT_DISPLAY_TIMEZONE,
): { hour: number; minute: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { hour: read("hour") % 24, minute: read("minute") };
}

/**
 * Safely parse any ISO string, epoch number, or Date instance into a valid Date object.
 * Strips microsecond overflow and parses timestamps cleanly. A date-time with no zone is
 * Saudi wall clock (how the API stores and returns it); one with `Z` or an offset is the
 * instant it names. The name is historical: the result is an instant, to be printed with
 * the formatters of this file (Saudi time).
 */
export function parseUTCDate(input: string | number | Date | null | undefined): Date | null {
  if (!input) return null;
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : input;
  }
  if (typeof input === "number") {
    const d = new Date(input < 1e11 ? input * 1000 : input);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  let str = String(input).trim();
  if (!str) return null;

  if (/^\d+$/.test(str)) {
    const num = Number(str);
    const d = new Date(num < 1e11 ? num * 1000 : num);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  if (str.includes(" ") && !str.includes("T")) {
    str = str.replace(" ", "T");
  }
  // Truncate microsecond digits (>3 digits after decimal point) to 3 digits
  str = str.replace(/(\.\d{3})\d+/, "$1");

  // A timestamp with no zone (e.g. "2026-09-17T10:39:00") is Saudi wall clock
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?$/.test(str)) {
    str += APP_TIMEZONE_OFFSET;
  }

  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Safely turn an rsuite-style date range (`[Date, Date] | null`) into
 * `{ from, to }` UTC ISO date strings (YYYY-MM-DD).
 */
export function dateRangeToISO(range: readonly (Date | null | undefined)[] | null | undefined): {
  from: string;
  to: string;
} {
  const toISO = (d: Date | null | undefined): string =>
    d instanceof Date && !Number.isNaN(d.getTime()) ? toUTCISODate(d) : "";
  return {
    from: toISO(range?.[0]),
    to: toISO(range?.[1]),
  };
}

/**
 * Resolves standard locale tag for date/time formatting.
 * For Arabic locales, uses "ar-SA-u-nu-latn" to ensure Latin/Western digits (0-9)
 * with localized Arabic month/day/period names.
 */
export function resolveDateLocale(langOrIsArabic?: string | boolean): string {
  if (typeof langOrIsArabic === "boolean") {
    return langOrIsArabic ? "ar-SA-u-nu-latn" : "en-US";
  }
  const isAr = isRtlLang(langOrIsArabic);
  return isAr ? "ar-SA-u-nu-latn" : "en-US";
}

/**
 * Shared compact date & time formatter (e.g., "Oct 19, 14:30" / "19 أكتوبر، 14:30").
 * Saudi time by default.
 */
export function formatFoodicsDate(
  value?: string | number | Date | null,
  langOrIsArabic?: string | boolean,
  timeZone: string = DEFAULT_DISPLAY_TIMEZONE,
): string {
  if (!value) return "—";
  const d = parseUTCDate(value);
  if (!d || Number.isNaN(d.getTime())) return typeof value === "string" ? value : "—";
  return d.toLocaleString(resolveDateLocale(langOrIsArabic), {
    timeZone,
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/**
 * Shared date-only formatter (e.g., "Oct 19, 2026" / "19 أكتوبر 2026").
 * Defaults to APP_TIMEZONE ("Asia/Riyadh").
 */
export function formatDateOnly(
  value?: string | number | Date | null,
  langOrIsArabic?: string | boolean,
  timeZone: string = APP_TIMEZONE,
): string {
  if (!value) return "—";
  const d = parseUTCDate(value);
  if (!d || Number.isNaN(d.getTime())) return typeof value === "string" ? value : "—";
  return d.toLocaleDateString(resolveDateLocale(langOrIsArabic), {
    timeZone,
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

/**
 * Shared time-only formatter (e.g., "02:30:15 PM" / "02:30:15 م").
 * Defaults to APP_TIMEZONE ("Asia/Riyadh").
 */
export function formatTimeOnly(
  value?: string | number | Date | null,
  langOrIsArabic?: string | boolean,
  timeZone: string = APP_TIMEZONE,
  options?: {
    second?: "2-digit" | "numeric";
    hour12?: boolean;
  },
): string {
  if (!value) return "—";
  const d = parseUTCDate(value);
  if (!d || Number.isNaN(d.getTime())) return typeof value === "string" ? value : "—";
  return d.toLocaleTimeString(resolveDateLocale(langOrIsArabic), {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: options?.second ?? "2-digit",
    hour12: options?.hour12 ?? true,
  });
}

/**
 * Formats a date string or timestamp as a localized date (Saudi time by default).
 */
export function formatUTCDate(
  iso: string | number | Date | null | undefined,
  lang?: string,
  timeZone: string = DEFAULT_DISPLAY_TIMEZONE,
): string {
  const d = parseUTCDate(iso);
  if (!d) return "";
  return d.toLocaleDateString(resolveDateLocale(lang), {
    timeZone,
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Formats a time string or timestamp (Saudi time by default).
 */
export function formatUTCTime(
  iso: string | number | Date | null | undefined,
  lang?: string,
  timeZone: string = DEFAULT_DISPLAY_TIMEZONE,
): string {
  const d = parseUTCDate(iso);
  if (!d) return "";
  return d.toLocaleTimeString(resolveDateLocale(lang), {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Formats a full date and time string (Saudi time by default).
 */
export function formatUTCDateTime(
  iso: string | number | Date | null | undefined,
  lang?: string,
  timeZone: string = DEFAULT_DISPLAY_TIMEZONE,
): string {
  const d = parseUTCDate(iso);
  if (!d) return "";
  return d.toLocaleString(resolveDateLocale(lang), {
    timeZone,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Legacy alias for formatUTCDateTime (Saudi time by default) */
export function formatDateTime(
  iso: string | number | Date | null | undefined,
  lang?: string,
  timeZone: string = DEFAULT_DISPLAY_TIMEZONE,
): string {
  return formatUTCDateTime(iso, lang, timeZone);
}

/* ══════════════════════════════════════════════════════════════════════
 * Export Date & Time Helpers (Human-Readable Local Formats for CSV/Excel)
 * ══════════════════════════════════════════════════════════════════════ */

export interface ExportDateTimeOptions {
  /**
   * Target IANA time zone.
   * Defaults to APP_TIMEZONE ("Asia/Riyadh", UTC+3).
   */
  timeZone?: string;
  /**
   * Formatting mode:
   * - "auto": if value is pure date (YYYY-MM-DD) or midnight (00:00:00) in target timezone, formats as "YYYY-MM-DD".
   *   Otherwise formats as "YYYY-MM-DD HH:mm:ss".
   * - "datetime": always formats as "YYYY-MM-DD HH:mm:ss".
   * - "date": always formats as "YYYY-MM-DD".
   * - "time": always formats as "HH:mm:ss".
   * Default: "auto".
   */
  mode?: "auto" | "datetime" | "date" | "time";
  /**
   * Whether to include seconds when outputting time. Defaults to true.
   */
  includeSeconds?: boolean;
  /**
   * Fallback value when input is null, undefined, empty, or unparseable. Defaults to "".
   */
  fallback?: string;
}

/**
 * Checks if a string is a standard ISO 8601 timestamp string
 * (e.g. "2026-06-17T21:00:00.000000Z", "2026-06-17T14:30:00Z", "2026-06-17T14:30:00+03:00").
 */
export function isIso8601String(val: unknown): val is string {
  if (typeof val !== "string") return false;
  const s = val.trim();
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/i.test(s);
}

/**
 * Global reusable date/time formatting function for export files (CSV, Excel).
 * Converts ISO 8601 timestamps and Date objects into consistent, human-readable
 * local date and time strings in the configured platform timezone (APP_TIMEZONE / Asia/Riyadh).
 *
 * Prevents timezone shifting for pure dates and safely handles null/empty/invalid values.
 */
export function formatExportDateTime(
  input: string | number | Date | null | undefined,
  options?: ExportDateTimeOptions,
): string {
  const timeZone = options?.timeZone || APP_TIMEZONE;
  const mode = options?.mode || "auto";
  const includeSeconds = options?.includeSeconds ?? true;
  const fallback = options?.fallback ?? "";

  if (input === null || input === undefined || input === "") {
    return fallback;
  }

  // If already a clean YYYY-MM-DD string with no time component
  if (typeof input === "string") {
    const trimmed = input.trim();
    if (!trimmed) return fallback;
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      if (mode === "date" || mode === "auto") return trimmed;
      if (mode === "datetime") return `${trimmed} 00:00:00`;
      if (mode === "time") return "00:00:00";
    }
  }

  // Parse using robust parseUTCDate helper
  const d = parseUTCDate(input);
  if (!d || Number.isNaN(d.getTime())) {
    return fallback;
  }

  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });

    const parts: Record<string, string> = {};
    for (const p of formatter.formatToParts(d)) {
      parts[p.type] = p.value;
    }

    const { year, month, day, hour = "00", minute = "00", second = "00" } = parts;
    if (!year || !month || !day) return fallback;

    const datePart = `${year}-${month}-${day}`;
    const timePart = includeSeconds ? `${hour}:${minute}:${second}` : `${hour}:${minute}`;
    const isMidnight = hour === "00" && minute === "00" && second === "00";

    if (mode === "date") return datePart;
    if (mode === "time") return timePart;
    if (mode === "datetime") return `${datePart} ${timePart}`;

    // "auto" mode: if midnight in target timezone, output date-only; otherwise datetime
    return isMidnight ? datePart : `${datePart} ${timePart}`;
  } catch {
    return fallback;
  }
}

/**
 * Convenience wrapper for export operations requiring date-only format (YYYY-MM-DD).
 */
export function formatExportDate(
  input: string | number | Date | null | undefined,
  options?: Omit<ExportDateTimeOptions, "mode">,
): string {
  return formatExportDateTime(input, { ...options, mode: "date" });
}

/**
 * Automatically formats cell values if they are Date objects or ISO 8601 strings.
 * Leaves non-date strings, numbers, and booleans untouched.
 */
export function formatIfIsoDate(val: unknown, options?: ExportDateTimeOptions): unknown {
  if (val instanceof Date) {
    return formatExportDateTime(val, options);
  }
  if (isIso8601String(val)) {
    return formatExportDateTime(val, options);
  }
  return val;
}
