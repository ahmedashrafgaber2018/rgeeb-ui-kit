import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGUAGES } from "../i18n/createI18n";
import { cn } from "../lib/cn";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";

const LABELS: Record<string, string> = {
  en: "English",
  ar: "العربية",
};

export interface LanguageSwitcherProps {
  /** "icon" = globe dropdown (top bar). "toggle" = one button that switches to the other language (login page). */
  variant?: "icon" | "toggle";
  className?: string;
}

export function LanguageSwitcher({ variant = "icon", className }: LanguageSwitcherProps) {
  const { t, i18n } = useTranslation();
  const current = (i18n.resolvedLanguage ?? i18n.language ?? "en").slice(0, 2);

  if (variant === "toggle") {
    const next = current === "ar" ? "en" : "ar";
    return (
      <Button
        variant="ghost"
        size="sm"
        className={className}
        onClick={() => void i18n.changeLanguage(next)}
        aria-label={t("common.changeLanguage")}
      >
        <Globe />
        <span lang={next}>{LABELS[next]}</span>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className={className} aria-label={t("common.changeLanguage")}>
          <Globe className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {SUPPORTED_LANGUAGES.map((lng) => (
          <DropdownMenuItem
            key={lng}
            lang={lng}
            onClick={() => void i18n.changeLanguage(lng)}
            className={cn(current === lng && "text-primary font-semibold")}
          >
            {LABELS[lng] ?? lng}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
