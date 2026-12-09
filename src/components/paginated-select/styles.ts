import type { StylesConfig, Theme } from "react-select";
import type { SelectOption } from "./helpers";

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

export interface CreateSelectStylesParams {
  isDark: boolean;
  hasError: boolean;
  isDisabled: boolean;
  isRtl: boolean;
  height: number;
  isMulti: boolean;
  resolvedBorderWidth: number;
  hasMultiChips: boolean;
}

export function createSelectStyles({
  isDark,
  hasError,
  isDisabled,
  isRtl,
  height,
  isMulti,
  resolvedBorderWidth,
  hasMultiChips,
}: CreateSelectStylesParams): StylesConfig<SelectOption, boolean> {
  const borderColor = hasError ? COLORS.red : isDark ? COLORS.borderDark : COLORS.borderLight;
  const focusBorderColor = hasError ? COLORS.red : COLORS.orange;
  const focusShadow = hasError
    ? "0 0 0 4px rgba(239,68,68,0.15)"
    : "0 0 0 4px rgba(249,115,22,0.18)";

  return {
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
  };
}

export function createSelectTheme(theme: Theme, isDark: boolean): Theme {
  return {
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
  };
}
