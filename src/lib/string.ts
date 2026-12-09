/**
 * Check if the given language (or, when omitted, the document direction) is RTL/Arabic.
 */
export function isRtlLang(lang?: string | null): boolean {
  if (lang) return lang.toLowerCase().startsWith("ar");
  if (typeof document === "undefined") return false;
  const root = document.documentElement;
  if (root.dir) return root.dir === "rtl";
  return (root.lang || "").toLowerCase().startsWith("ar");
}

/**
 * Convert snake_case or kebab-case identifiers to clean Title Case.
 */
export function formatSnakeCase(str?: string): string {
  if (!str) return "";
  return str
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

/**
 * Truncate long strings with ellipsis.
 */
export function truncateText(text?: string, maxLen = 40): string {
  if (!text) return "";
  return text.length > maxLen ? `${text.slice(0, maxLen)}...` : text;
}

/**
 * Get initials from user or organization name.
 */
export function getInitials(name?: string, maxChars = 2): string {
  if (!name) return "RG";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return (parts[0] ?? "").slice(0, maxChars).toUpperCase();
  return ((parts[0]?.[0] ?? "") + (parts[parts.length - 1]?.[0] ?? "")).toUpperCase();
}

/**
 * Unicode/Arabic-safe 1–2 character initials for an avatar fallback.
 */
export function initialsOf(name: string | null | undefined, fallback = "?"): string {
  if (!name) return fallback;
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;
  const first = Array.from(parts[0]!)[0] ?? "";
  const last = parts.length > 1 ? (Array.from(parts[parts.length - 1]!)[0] ?? "") : "";
  return (first + last).toUpperCase() || fallback;
}

/**
 * Escape HTML special characters for safe markup or XML insertion.
 */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
