/**
 * Shared TanStack Query cache & polling defaults across all Rgeeb products.
 * Matches the legacy `rgeeb-saas-frontend` configuration so every product
 * gets consistent staleTime, gcTime, polling intervals, and smart retry behavior.
 */

export const CACHE_TIMES = {
  /** Static / rarely changing metadata (branches, templates, catalog, roles) — 30 minutes */
  STATIC_METADATA: 30 * 60 * 1000,
  /** Normal interactive data (agents, tools, settings, dashboards) — 3 minutes */
  STANDARD: 3 * 60 * 1000,
  /** Live monitoring telemetry & active feeds — 1 minute */
  LIVE_MONITOR: 1 * 60 * 1000,
  /** Real-time / frequent telemetry fallback — 10 seconds */
  REALTIME: 10 * 1000,
  /** Static metadata garbage collection retention time — 60 minutes */
  STATIC_METADATA_GC: 60 * 60 * 1000,
} as const;

export const GC_TIMES = {
  /** Static / rarely changing metadata garbage collection time — 60 minutes */
  STATIC_METADATA: 60 * 60 * 1000,
  /** Standard in-memory garbage collection time — 15 minutes */
  STANDARD: 15 * 60 * 1000,
} as const;

export const POLL_INTERVALS = {
  /** Live monitoring screens — 3 minutes */
  LIVE_MONITOR: 3 * 60 * 1000,
  /** Operational tracking — 3 minutes */
  OPERATIONAL: 3 * 60 * 1000,
  /** Unread notifications counter — 3 minutes */
  NOTIFICATIONS: 3 * 60 * 1000,
  /** Temporary polling during upload / processing / fallback — 10 seconds */
  TRANSIENT: 10 * 1000,
  /** Doork cashier board — today's tickets while tab is visible — 5 seconds */
  pagerBoard: 5_000,
  /** Doork counter console — visible tab poll (3s) & hidden tab poll (15s) */
  pagerCounterVisible: 3_000,
  pagerCounterHidden: 15_000,
} as const;

/**
 * Shared TanStack Query retry policy:
 * - Never retry 4xx client errors (400/401/403/404/422)
 * - Retry 429 rate-limiting up to 3 times
 * - Retry 5xx / network errors up to 2 times
 */
export function defaultQueryRetry(failureCount: number, error: unknown): boolean {
  const status = (error as { status?: number } | null | undefined)?.status;
  if (status === 429) return failureCount < 3;
  if (status && status >= 400 && status < 500) return false;
  return failureCount < 2;
}

/**
 * Shared `QueryClient({ defaultOptions: { queries: DEFAULT_QUERY_OPTIONS } })` preset.
 */
export const DEFAULT_QUERY_OPTIONS = {
  staleTime: CACHE_TIMES.STANDARD,
  gcTime: GC_TIMES.STANDARD,
  refetchOnWindowFocus: false,
  refetchOnReconnect: "always" as const,
  retry: defaultQueryRetry,
};
