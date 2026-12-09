/**
 * Shared CSV escaping utilities (RFC 4180 + spreadsheet formula-injection guard).
 */

export interface EscapeCsvCellOptions {
  /** Always wrap the returned value in double quotes (default: false — quote only when needed). */
  alwaysQuote?: boolean;
  /** Prefix cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with `'` (default: true). */
  guardFormula?: boolean;
}

/**
 * Escapes a single CSV cell according to RFC 4180 and optionally neutralises
 * spreadsheet formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`).
 */
export function escapeCsvCell(value: unknown, options: EscapeCsvCellOptions = {}): string {
  const { alwaysQuote = false, guardFormula = true } = options;
  let s = value === null || value === undefined ? "" : String(value);

  if (guardFormula && /^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }

  if (alwaysQuote || /[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}
