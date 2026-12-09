import { useTranslation } from "react-i18next";
import { cn } from "../../lib/cn";
import { useTheme } from "../../theme/ThemeProvider";

export type ProductId = "core" | "voice" | "doork" | "office";

export interface LogoProps {
  className?: string;
  /** "auto" follows the active theme. */
  variant?: "auto" | "light" | "dark";
  /** Logo for light backgrounds. Default "/logo-light.png" (copy from `@rgeeb/ui/assets`). */
  src?: string;
  /** Logo for dark backgrounds. Default "/logo-dark.png". */
  srcDark?: string;
}

/**
 * Brand logo image. The light/dark files are different artwork variants
 * (one optimised for light backgrounds, the other for dark); we swap on the active theme.
 */
export function Logo({
  className = "h-8 w-auto",
  variant = "auto",
  src = "/logo-light.png",
  srcDark = "/logo-dark.png",
}: LogoProps) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const effective = variant === "auto" ? theme : variant;
  return <img src={effective === "dark" ? srcDark : src} alt={t("common.companyLogo")} className={className} />;
}

export interface BrandMarkProps {
  product?: ProductId;
  className?: string;
  /** Hide the text and show only the "R" mark (collapsed sidebar). */
  compact?: boolean;
}

/**
 * Text wordmark that needs no image assets: orange "R" mark + "Rgeeb" + product name in the product accent.
 * e.g. "Rgeeb Voice", "رقيب Doork".
 */
export function BrandMark({ product = "core", className, compact = false }: BrandMarkProps) {
  const { t } = useTranslation();
  return (
    <span className={cn("inline-flex items-center gap-2 font-bold", className)}>
      <span
        aria-hidden
        className="bg-primary text-primary-foreground grid size-8 shrink-0 place-items-center rounded-lg text-base"
      >
        R
      </span>
      {!compact && (
        <span className="text-lg leading-none tracking-tight">
          {t("products.core")}
          {product !== "core" && <span className="text-product-accent ms-1.5">{t(`products.${product}`)}</span>}
        </span>
      )}
    </span>
  );
}
