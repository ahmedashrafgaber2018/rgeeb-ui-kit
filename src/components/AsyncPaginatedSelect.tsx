"use client";
/**
 * AuthPaginatedSelect & AsyncPaginatedSelect (PaginatedSelect)
 * Exact port of Rgeeb's paginated async select with the orange/navy design system,
 * static + async paginated modes, single + multi select, RTL & dark/light support.
 */

import * as React from "react";
import { AsyncPaginate, type LoadOptions } from "react-select-async-paginate";
import type { GroupBase, MultiValue, SingleValue, Theme } from "react-select";
import { useTranslation } from "react-i18next";
import { isRtlLanguage } from "../i18n/createI18n";
import { useTheme } from "../theme/ThemeProvider";
import {
  SELECT_CLASS_PREFIX,
  defaultFetcher,
  shouldCloseMenuOnScroll,
  unwrapList,
  unwrapPagination,
  type Additional,
  type PaginatedSelectFetcher,
  type SelectOption,
} from "./paginated-select/helpers";
import { createSelectStyles, createSelectTheme } from "./paginated-select/styles";

export { shouldCloseMenuOnScroll, type PaginatedSelectFetcher, type SelectOption };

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

  const resolvedBorderWidth = borderWidth ?? (height <= 38 ? 1.5 : 2);
  const hasMultiChips = Boolean(isMulti && values && values.length > 0);

  const selectStyles = React.useMemo(
    () =>
      createSelectStyles({
        isDark,
        hasError,
        isDisabled,
        isRtl,
        height,
        isMulti,
        resolvedBorderWidth,
        hasMultiChips,
      }),
    [isDark, hasError, isDisabled, isRtl, height, isMulti, resolvedBorderWidth, hasMultiChips],
  );

  const selectTheme = React.useCallback(
    (theme: Theme): Theme => createSelectTheme(theme, isDark),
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
