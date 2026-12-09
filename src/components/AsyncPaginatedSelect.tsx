"use client";
/**
 * AuthPaginatedSelect & AsyncPaginatedSelect (PaginatedSelect)
 * Exact port of Rgeeb's paginated async select with the orange/navy design system,
 * static + async paginated modes, single + multi select, RTL & dark/light support.
 */

import * as React from "react";
import { AsyncPaginate, type LoadOptions } from "react-select-async-paginate";
import type { GroupBase, MultiValue, SingleValue, StylesConfig, Theme } from "react-select";
import { useTranslation } from "react-i18next";
import { isRtlLanguage } from "../i18n/createI18n";
import { useTheme } from "../theme/ThemeProvider";

const COLORS = {
  orange: "#F97316",
  red: "#EF4444",
  cardDark: "#263450",
  inputDark: "#243552",
  borderDark: "rgba(255,255,255,0.12)",
  borderDarkSubtle: "rgba(255,255,255,0.07)",
  textDark: "#F1F5F9",
  textDarkMuted: "#94A3B8",
  textDarkFaint: "#475569",
  textDarkBorder: "#CBD5E1",
  bgCard: "#FFFFFF",
  inputLight: "#F9FAFB",
  borderLight: "rgba(15,30,58,0.15)",
  textLight: "#0F1E3A",
  textLightMuted: "#6B7280",
  textLightFaint: "#9CA3AF",
} as const;

export interface SelectOption {
  value: string;
  label: string;
  raw?: Record<string, unknown>;
}

interface Additional {
  page: number;
}

const SELECT_CLASS_PREFIX = "rgeeb-aps";

export type PaginatedSelectFetcher = (
  endpoint: string,
  query: Record<string, string | number | boolean | undefined>,
) => Promise<unknown>;

async function defaultFetcher(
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

function unwrapList(raw: unknown): Record<string, unknown>[] {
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

function unwrapPagination(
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

export interface AuthPaginatedSelectProps {
  /** Backend endpoint to load options from (async paginated mode). Optional when `options` is provided. */
  endpoint?: string;
  /** Custom fetcher for `endpoint` (e.g. product API client with Bearer token). Defaults to `fetch`. */
  fetcher?: PaginatedSelectFetcher;
  /** Static options list (client-side keyword filtering, no network call). */
  options?: SelectOption[];
  labelKey?: string;
  valueKey?: string;
  /** Selected value (single-select mode). */
  value?: string | null | undefined;
  /** Change handler (single-select mode). */
  onChange?: (value: string | null, raw?: Record<string, unknown>) => void;
  /** Enable multi-selection. */
  isMulti?: boolean;
  /** Selected values (multi-select mode). */
  values?: string[];
  /** Change handler (multi-select mode). */
  onValuesChange?: (values: string[], raw?: Record<string, unknown>[]) => void;
  defaultSelectedOptions?: SelectOption[];
  placeholder?: string;
  isClearable?: boolean;
  isDisabled?: boolean;
  extraParams?: Record<string, string | number | boolean | undefined>;
  perPage?: number;
  debounceTimeout?: number;
  defaultOption?: SelectOption;
  isDark: boolean;
  hasError?: boolean;
  id?: string;
  className?: string;
  height?: number;
  borderWidth?: number;
  menuPortalTarget?: HTMLElement | null;
  omitAllParam?: boolean;
  filterOption?: (option: SelectOption) => boolean;
  formatLabel?: (label: string, raw: Record<string, unknown>) => string;
}

export function AuthPaginatedSelect({
  endpoint,
  fetcher = defaultFetcher,
  options: staticOptions,
  labelKey = "name",
  valueKey = "id",
  value,
  onChange,
  isMulti = false,
  values,
  onValuesChange,
  defaultSelectedOptions,
  placeholder,
  isClearable = true,
  isDisabled = false,
  extraParams,
  perPage = 20,
  debounceTimeout = 350,
  defaultOption,
  isDark,
  hasError = false,
  id,
  height = 52,
  borderWidth,
  className,
  menuPortalTarget,
  omitAllParam = false,
  filterOption,
  formatLabel,
}: AuthPaginatedSelectProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const [autoPortalTarget, setAutoPortalTarget] = React.useState<HTMLElement | null>(null);

  React.useEffect(() => {
    if (menuPortalTarget !== undefined || typeof document === "undefined") return;
    setAutoPortalTarget(document.body);
  }, [menuPortalTarget]);

  const effectivePortalTarget =
    menuPortalTarget !== undefined
      ? (menuPortalTarget ?? undefined)
      : (autoPortalTarget ?? undefined);

  const menuPosition: "fixed" | "absolute" = effectivePortalTarget != null ? "fixed" : "absolute";

  const closeMenuOnScroll = React.useCallback((e: Event) => {
    return shouldCloseMenuOnScroll(e.target);
  }, []);

  const [resolvedOption, setResolvedOption] = React.useState<SelectOption | null>(
    value && defaultOption ? defaultOption : null,
  );
  const [resolvedOptions, setResolvedOptions] = React.useState<SelectOption[]>(
    defaultSelectedOptions ?? [],
  );

  React.useEffect(() => {
    if (!value) setResolvedOption(null);
  }, [value]);

  const resolveAbortRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (isMulti) {
      if (staticOptions && values) {
        const matches = staticOptions.filter((o) => values.includes(String(o.value)));
        setResolvedOptions(matches);
      }
      return;
    }
    if (!value) return;
    if (resolvedOption && resolvedOption.value === String(value)) return;
    if (staticOptions) {
      const match = staticOptions.find((o) => o.value === String(value));
      if (match) setResolvedOption(match);
      return;
    }
    if (!endpoint) return;
    const ep = endpoint;
    if (resolveAbortRef.current === String(value)) return;
    resolveAbortRef.current = String(value);
    let cancelled = false;
    (async () => {
      try {
        const raw = await fetcher(ep, {
          id: value,
          per_page: perPage,
          ...(!omitAllParam ? { all: 1 } : {}),
          ...extraParams,
        });
        const list = unwrapList(raw);
        const match =
          list.find((it) => String(it[valueKey] ?? it.id ?? "") === String(value)) ?? list[0];
        if (!cancelled && match) {
          let resolvedLabel = String(
            match[labelKey] ?? match.name ?? match.name_en ?? match.title ?? value,
          );
          if (formatLabel) {
            resolvedLabel = formatLabel(resolvedLabel, match);
          }
          setResolvedOption({
            value: String(match[valueKey] ?? match.id ?? value),
            label: resolvedLabel,
            raw: match,
          });
        }
      } catch {
        /* leave placeholder; menu will still load options on open */
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, isMulti, endpoint, labelKey, valueKey, perPage, staticOptions, omitAllParam]);

  React.useEffect(() => {
    if (!isMulti) return;
    const ids = values ?? [];
    setResolvedOptions((prev) => prev.filter((o) => ids.includes(o.value)));
  }, [isMulti, values]);

  const { t, i18n } = useTranslation();
  const isRtl = isRtlLanguage(i18n.resolvedLanguage ?? i18n.language ?? "en");
  const loadingText = placeholder ?? t("paginatedSelect.loading", "Loading options…");
  const noOptionsText = t("paginatedSelect.noOptions", "No options found");
  const extraParamsKey = JSON.stringify(extraParams);

  const loadOptions: LoadOptions<
    SelectOption,
    GroupBase<SelectOption>,
    Additional
  > = React.useCallback(
    async (inputValue, _prev, additional) => {
      if (staticOptions) {
        const kw = inputValue.trim().toLowerCase();
        const filtered = kw
          ? staticOptions.filter((o) => (o?.label ?? "").toLowerCase().includes(kw))
          : staticOptions;
        return { options: filtered, hasMore: false, additional: { page: 1 } };
      }
      const page = additional?.page ?? 1;
      if (!endpoint) {
        return { options: [], hasMore: false, additional: { page: 1 } };
      }
      try {
        const raw = await fetcher(endpoint, {
          page,
          per_page: perPage,
          ...(inputValue ? { keyword: inputValue } : {}),
          ...(!omitAllParam ? { all: 1 } : {}),
          ...extraParams,
        });
        const list = unwrapList(raw);
        const { hasMore, nextPage } = unwrapPagination(raw, page);
        let options: SelectOption[] = list.map((item) => ({
          value: String(item[valueKey] ?? item.id ?? ""),
          label: String(
            item[labelKey] ?? item.name ?? item.name_en ?? item.title ?? item[valueKey] ?? "",
          ),
          raw: item,
        }));
        if (formatLabel) {
          options = options.map((o) => ({ ...o, label: formatLabel(o.label, o.raw ?? {}) }));
        }
        if (filterOption) {
          options = options.filter(filterOption);
        }
        return { options, hasMore, additional: { page: nextPage } };
      } catch {
        return { options: [], hasMore: false, additional: { page: 1 } };
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [endpoint, fetcher, labelKey, valueKey, perPage, extraParamsKey, staticOptions, omitAllParam, filterOption, formatLabel],
  );

  const handleChange = React.useCallback(
    (opt: SingleValue<SelectOption> | MultiValue<SelectOption>) => {
      if (isMulti) {
        const arr = Array.isArray(opt)
          ? ([...opt] as SelectOption[])
          : opt
            ? [opt as SelectOption]
            : [];
        setResolvedOptions(arr);
        onValuesChange?.(
          arr.map((o) => o.value),
          arr.map((o) => o.raw ?? {}),
        );
      } else {
        const single = (opt ?? null) as SelectOption | null;
        setResolvedOption(single);
        onChange?.(single?.value ?? null, single?.raw);
      }
    },
    [isMulti, onChange, onValuesChange],
  );

  const borderColor = hasError ? COLORS.red : isDark ? COLORS.borderDark : COLORS.borderLight;
  const focusBorderColor = hasError ? COLORS.red : COLORS.orange;
  const focusShadow = hasError
    ? "0 0 0 4px rgba(239,68,68,0.15)"
    : "0 0 0 4px rgba(249,115,22,0.18)";

  const resolvedBorderWidth = borderWidth ?? (height <= 38 ? 1.5 : 2);
  const hasMultiChips = Boolean(isMulti && values && values.length > 0);

  const selectStyles: StylesConfig<SelectOption, boolean> = React.useMemo(
    () => ({
      control: (base, state) => ({
        ...base,
        minHeight: height,
        height: hasMultiChips ? "auto" : height,
        borderRadius: 12,
        borderColor: state.isFocused ? focusBorderColor : borderColor,
        borderWidth: resolvedBorderWidth,
        backgroundColor: isDark ? COLORS.inputDark : COLORS.inputLight,
        boxShadow: state.isFocused ? focusShadow : "none",
        "&:hover": {
          borderColor: state.isFocused ? focusBorderColor : COLORS.orange,
        },
        fontSize: "14px",
        fontFamily: "inherit",
        direction: isRtl ? "rtl" : "ltr",
        transition: "border-color 0.2s, box-shadow 0.2s",
        cursor: isDisabled ? "not-allowed" : "pointer",
        opacity: isDisabled ? 0.6 : 1,
      }),
      valueContainer: (base) => ({
        ...base,
        padding: hasMultiChips
          ? isRtl
            ? "2px 10px 2px 36px"
            : "2px 36px 2px 10px"
          : isRtl
            ? "0 14px 0 44px"
            : "0 44px 0 14px",
        flexWrap: isMulti ? "wrap" : "nowrap",
        gap: 4,
        overflow: "hidden",
      }),
      indicatorsContainer: (base) => ({
        ...base,
        height: hasMultiChips ? "auto" : height - resolvedBorderWidth * 2,
      }),
      placeholder: (base) => ({
        ...base,
        color: isDark ? COLORS.textDarkFaint : COLORS.textLightFaint,
        fontSize: "14.5px",
        fontWeight: 500,
        textAlign: isRtl ? "right" : "left",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        maxWidth: "100%",
      }),
      singleValue: (base) => ({
        ...base,
        color: isDark ? COLORS.textDark : COLORS.textLight,
        fontSize: "14.5px",
        fontWeight: 500,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        maxWidth: "100%",
      }),
      multiValue: (base) => ({
        ...base,
        borderRadius: 8,
        backgroundColor: isDark ? "rgba(249,115,22,0.18)" : "rgba(249,115,22,0.1)",
        margin: 0,
      }),
      multiValueLabel: (base) => ({
        ...base,
        color: isDark ? COLORS.textDark : COLORS.textLight,
        fontSize: "12.5px",
        fontWeight: 600,
        padding: "2px 6px",
      }),
      multiValueRemove: (base) => ({
        ...base,
        borderRadius: "0 8px 8px 0",
        color: isDark ? COLORS.textDarkMuted : COLORS.textLightMuted,
        "&:hover": {
          backgroundColor: "rgba(239,68,68,0.15)",
          color: COLORS.red,
        },
      }),
      menu: (base) => ({
        ...base,
        backgroundColor: isDark ? COLORS.cardDark : COLORS.bgCard,
        border: `2px solid ${isDark ? COLORS.borderDarkSubtle : COLORS.borderLight}`,
        borderRadius: 14,
        boxShadow: isDark ? "0 16px 40px rgba(0,0,0,0.5)" : "0 8px 32px rgba(15,30,58,0.12)",
        zIndex: 9999,
        marginTop: 6,
        overflow: "hidden",
        pointerEvents: "auto",
      }),
      menuPortal: (base) => ({
        ...base,
        zIndex: 9999,
        pointerEvents: "auto",
      }),
      menuList: (base) => ({
        ...base,
        padding: 6,
        maxHeight: 280,
        backgroundColor: isDark ? COLORS.cardDark : COLORS.bgCard,
      }),
      option: (base, state) => ({
        ...base,
        borderRadius: 10,
        backgroundColor: state.isSelected
          ? COLORS.orange
          : state.isFocused
            ? isDark
              ? "rgba(249,115,22,0.1)"
              : "rgba(249,115,22,0.06)"
            : "transparent",
        color: state.isSelected ? "#fff" : isDark ? COLORS.textDark : COLORS.textLight,
        cursor: "pointer",
        fontWeight: state.isSelected ? 600 : 500,
        fontSize: "14px",
        padding: "10px 12px",
        transition: "background 0.15s",
        "&:active": {
          backgroundColor: isDark ? "rgba(249,115,22,0.2)" : "rgba(249,115,22,0.12)",
        },
      }),
      input: (base) => ({
        ...base,
        color: isDark ? COLORS.textDark : COLORS.textLight,
        fontSize: "14.5px",
        fontWeight: 500,
      }),
      loadingMessage: (base) => ({
        ...base,
        color: isDark ? COLORS.textDarkMuted : COLORS.textLightMuted,
        fontSize: "14px",
      }),
      noOptionsMessage: (base) => ({
        ...base,
        color: isDark ? COLORS.textDarkMuted : COLORS.textLightMuted,
        fontSize: "14px",
      }),
      clearIndicator: (base) => ({
        ...base,
        color: isDark ? COLORS.textDarkMuted : COLORS.textLightFaint,
        padding: "0 4px",
        "&:hover": { color: COLORS.orange },
      }),
      dropdownIndicator: (base) => ({
        ...base,
        color: isDark ? COLORS.textDarkMuted : COLORS.textLightFaint,
        padding: "0 12px 0 4px",
        "&:hover": { color: COLORS.orange },
      }),
      indicatorSeparator: () => ({ display: "none" }),
    }),
    [
      isDark,
      borderColor,
      focusBorderColor,
      focusShadow,
      isDisabled,
      isRtl,
      height,
      isMulti,
      resolvedBorderWidth,
      hasMultiChips,
    ],
  );

  const selectTheme = React.useCallback(
    (theme: Theme): Theme => ({
      ...theme,
      borderRadius: 12,
      colors: {
        ...theme.colors,
        primary: COLORS.orange,
        primary75: "rgba(249,115,22,0.75)",
        primary50: "rgba(249,115,22,0.5)",
        primary25: "rgba(249,115,22,0.25)",
        danger: COLORS.red,
        dangerLight: "rgba(239,68,68,0.2)",
        neutral0: isDark ? COLORS.cardDark : COLORS.bgCard,
        neutral5: isDark ? COLORS.inputDark : COLORS.inputLight,
        neutral10: isDark ? COLORS.borderDarkSubtle : COLORS.borderLight,
        neutral20: isDark ? COLORS.borderDark : COLORS.borderLight,
        neutral30: isDark ? COLORS.borderDark : "#D1D5DB",
        neutral40: isDark ? COLORS.textDarkMuted : COLORS.textLightFaint,
        neutral50: isDark ? COLORS.textDarkMuted : COLORS.textLightFaint,
        neutral60: isDark ? COLORS.textDarkBorder : COLORS.textLightMuted,
        neutral70: isDark ? COLORS.textDark : COLORS.textLight,
        neutral80: isDark ? COLORS.textDark : COLORS.textLight,
        neutral90: isDark ? COLORS.textDark : COLORS.textLight,
      },
    }),
    [isDark],
  );

  return (
    <div ref={wrapRef} className={className}>
      <AsyncPaginate
        inputId={id}
        classNamePrefix={SELECT_CLASS_PREFIX}
        isMulti={isMulti}
        value={isMulti ? resolvedOptions : resolvedOption}
        onChange={handleChange}
        loadOptions={loadOptions}
        additional={{ page: 1 }}
        cacheUniqs={[endpoint, extraParamsKey, staticOptions]}
        debounceTimeout={debounceTimeout}
        placeholder={placeholder}
        isClearable={isClearable}
        isDisabled={isDisabled}
        closeMenuOnSelect={!isMulti}
        hideSelectedOptions={false}
        styles={selectStyles}
        theme={selectTheme}
        menuPortalTarget={effectivePortalTarget}
        menuPosition={menuPosition}
        closeMenuOnScroll={closeMenuOnScroll}
        menuShouldScrollIntoView={false}
        loadingMessage={() => loadingText}
        noOptionsMessage={({ inputValue }) =>
          inputValue ? `${noOptionsText} "${inputValue}"` : noOptionsText
        }
      />
    </div>
  );
}

export interface AsyncPaginatedSelectProps extends Omit<AuthPaginatedSelectProps, "isDark"> {
  isDark?: boolean;
  /** Height in px. Defaults to 36 for dashboard. */
  height?: number;
}

function useSafeDarkMode(): boolean {
  try {
    const ctx = useTheme();
    return ctx.theme === "dark";
  } catch {
    if (typeof document !== "undefined") {
      return document.documentElement.classList.contains("dark");
    }
    return false;
  }
}

export function AsyncPaginatedSelect({
  isDark,
  height = 36,
  borderWidth = 1.5,
  ...props
}: AsyncPaginatedSelectProps) {
  const detectedDark = useSafeDarkMode();
  const effectiveIsDark = isDark !== undefined ? isDark : detectedDark;

  return (
    <AuthPaginatedSelect
      isDark={effectiveIsDark}
      height={height}
      borderWidth={borderWidth}
      {...props}
    />
  );
}

/** Alias matching common naming across Rgeeb products. */
export const PaginatedSelect = AsyncPaginatedSelect;
export default AsyncPaginatedSelect;
