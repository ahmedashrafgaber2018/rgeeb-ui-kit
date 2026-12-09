/**
 * Shared browser file-download utilities (no-op outside the browser).
 */

/** Triggers a browser download of a data URL or blob URL (PNG, PDF, etc.). */
export function downloadUrlFile(filename: string, url: string): void {
  if (typeof document === "undefined") return;
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Triggers a browser download of plain/structured text content. */
export function downloadTextFile(
  filename: string,
  text: string,
  mime = "text/plain;charset=utf-8",
): void {
  if (
    typeof document === "undefined" ||
    typeof URL === "undefined" ||
    typeof URL.createObjectURL !== "function"
  ) {
    return;
  }
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  downloadUrlFile(filename, url);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Triggers a UTF-8 BOM-prefixed CSV download so Excel renders Arabic text cleanly. */
export function downloadCsvFile(filename: string, csv: string): void {
  const content = csv.startsWith("\uFEFF") ? csv : `\uFEFF${csv}`;
  downloadTextFile(filename, content, "text/csv;charset=utf-8");
}
