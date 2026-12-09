export interface SelectOption {
  value: string;
  label: string;
  raw?: Record<string, unknown>;
}

export interface Additional {
  page: number;
}

export const SELECT_CLASS_PREFIX = "rgeeb-aps";

export type PaginatedSelectFetcher = (
  endpoint: string,
  query: Record<string, string | number | boolean | undefined>,
) => Promise<unknown>;

export async function defaultFetcher(
  endpoint: string,
  query: Record<string, string | number | boolean | undefined>,
): Promise<unknown> {
  const base = typeof window !== "undefined" ? window.location.origin : "http://localhost";
  const url = new URL(endpoint, base);
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") {
      url.searchParams.set(k, String(v));
    }
  }
  const target = endpoint.startsWith("http") ? url.toString() : `${url.pathname}${url.search}`;
  const res = await fetch(target, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function unwrapList(raw: unknown): Record<string, unknown>[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw as Record<string, unknown>[];
  const r = raw as Record<string, unknown>;
  if (r.data && typeof r.data === "object" && !Array.isArray(r.data)) {
    const inner = r.data as Record<string, unknown>;
    if (Array.isArray(inner.data)) return inner.data as Record<string, unknown>[];
  }
  if (Array.isArray(r.data)) return r.data as Record<string, unknown>[];
  if (Array.isArray(r.items)) return r.items as Record<string, unknown>[];
  return [];
}

export function unwrapPagination(
  raw: unknown,
  currentPage: number,
): { hasMore: boolean; nextPage: number } {
  const r = raw as Record<string, unknown>;
  const pagination =
    (r?.pagination as Record<string, unknown> | undefined) ??
    ((r?.data as Record<string, unknown>)?.pagination as Record<string, unknown> | undefined) ??
    (r?.meta as Record<string, unknown> | undefined);
  if (pagination) {
    const current = Number(pagination.current_page ?? pagination.currentPage ?? currentPage);
    const totalPages = Number(
      pagination.total_pages ?? pagination.totalPages ?? pagination.last_page ?? 1,
    );
    return { hasMore: current < totalPages, nextPage: current + 1 };
  }
  return { hasMore: false, nextPage: currentPage + 1 };
}

export function shouldCloseMenuOnScroll(target: EventTarget | null): boolean {
  if (
    target &&
    target instanceof HTMLElement &&
    target.closest(`.${SELECT_CLASS_PREFIX}__menu-list, .${SELECT_CLASS_PREFIX}__menu`)
  ) {
    return false;
  }
  return true;
}
