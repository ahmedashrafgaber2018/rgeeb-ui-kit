import * as React from "react";

/*
 * Hydration rule for every hook below: the FIRST render must equal what the server renders,
 * so browser-only state (matchMedia, localStorage, navigator) is read in an effect, never in useState().
 */

/** Reactive CSS media query. False on the server and on the first client render. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = React.useState(false);
  React.useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const media = window.matchMedia(query);
    setMatches(media.matches);
    const listener = (e: MediaQueryListEvent) => setMatches(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [query]);
  return matches;
}

/** True below the `md` breakpoint (768px). */
export function useIsMobile(breakpoint = 768): boolean {
  return useMediaQuery(`(max-width: ${breakpoint - 1}px)`);
}

/** Returns `value` after it stopped changing for `delay` ms. */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

/** Search box state with a debounced value for filtering / API calls. */
export function useDebounceSearch(initialValue = "", delay = 300) {
  const [searchValue, setSearchValue] = React.useState(initialValue);
  const debouncedValue = useDebounce(searchValue, delay);
  const handleSearchChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement> | string) => {
    setSearchValue(typeof e === "string" ? e : e.target.value);
  }, []);
  const clearSearch = React.useCallback(() => setSearchValue(""), []);
  return {
    searchValue,
    debouncedValue: searchValue ? debouncedValue : "",
    handleSearchChange,
    setSearchValue,
    clearSearch,
    isSearching: !!searchValue && searchValue !== debouncedValue,
  };
}

/** useState persisted in localStorage (JSON), synced across tabs. */
export function useLocalStorage<T>(key: string, initialValue: T): [T, (v: T | ((prev: T) => T)) => void, () => void] {
  const read = React.useCallback((): T => {
    if (typeof window === "undefined") return initialValue;
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? initialValue : (JSON.parse(raw) as T);
    } catch {
      return initialValue;
    }
    // initialValue is intentionally not a dependency (callers often pass literals).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const [value, setValue] = React.useState<T>(initialValue);
  React.useEffect(() => {
    setValue(read());
  }, [read]);

  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          /* quota / disabled */
        }
        return resolved;
      });
    },
    [key],
  );

  const reset = React.useCallback(() => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
    setValue(initialValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  React.useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) setValue(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key, read]);

  return [value, set, reset];
}

/** Tracks navigator.onLine. */
export function useOnlineStatus(): boolean {
  // Node 22 has a global `navigator` without `onLine`, so never read it during render.
  const [online, setOnline] = React.useState(true);
  React.useEffect(() => {
    setOnline(navigator.onLine !== false);
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);
  return online;
}

/** Current time, re-rendering every `intervalMs` (for "5 min ago" labels and clocks). */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
