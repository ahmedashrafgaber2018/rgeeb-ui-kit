import * as React from "react";
import { Globe, Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BrandMark, type ProductId } from "../components/brand/Logo";
import { useTheme } from "../theme/ThemeProvider";
import { cn } from "../lib/cn";

/** Shield illustration from the core login, recoloured with the product accent (currentColor). */
export function ShieldIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 178"
      fill="none"
      aria-hidden="true"
      className={cn("text-product-accent drop-shadow-[0_0_36px_color-mix(in_oklch,currentColor_30%,transparent)]", className)}
    >
      <circle cx="80" cy="94" r="72" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1.5" />
      <circle cx="80" cy="94" r="60" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1.5" />
      <path
        d="M80 18L24 42v42c0 32 24 58 56 68 32-10 56-36 56-68V42L80 18z"
        className="fill-sidebar"
        stroke="currentColor"
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />
      <path d="M80 30L34 50v34c0 26 19 47 46 56 27-9 46-30 46-56V50L80 30z" fill="currentColor" fillOpacity="0.08" />
      <rect x="63" y="82" width="34" height="28" rx="6" fill="currentColor" fillOpacity="0.9" />
      <path d="M68 82v-9a12 12 0 0124 0v9" stroke="currentColor" strokeOpacity="0.65" strokeWidth="4" strokeLinecap="round" />
      <circle cx="80" cy="93" r="5" fill="white" fillOpacity="0.25" />
      <rect x="77.5" y="95" width="5" height="8" rx="2.5" fill="white" fillOpacity="0.25" />
      <circle cx="110" cy="134" r="14" className="fill-status-success stroke-sidebar" strokeWidth="2" />
      <path d="M104 134l5 5 8-8" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="36" cy="80" r="3" fill="currentColor" fillOpacity="0.4" />
      <circle cx="50" cy="140" r="2.5" fill="currentColor" fillOpacity="0.3" />
      <circle cx="124" cy="72" r="3" fill="currentColor" fillOpacity="0.4" />
      <circle cx="115" cy="154" r="2" fill="currentColor" fillOpacity="0.25" />
    </svg>
  );
}

function StatusBadge({ dotClass, children, className }: { dotClass: string; children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "absolute flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-3 py-1.5 text-xs font-medium text-white/85 backdrop-blur-md",
        className,
      )}
    >
      <span className={cn("size-2 rounded-full shadow-[0_0_8px_currentColor]", dotClass)} />
      {children}
    </div>
  );
}

export interface AuthHeroProps {
  product?: ProductId;
  /** Override the hero copy. Defaults to the product's `auth.hero.<product>` (or the core `auth.brand`) messages. */
  headline?: React.ReactNode;
  highlight?: React.ReactNode;
  description?: React.ReactNode;
  /** Replace the shield illustration. */
  illustration?: React.ReactNode;
  stats?: Array<{ value: string; label: string }>;
}

export function AuthHero({ product = "core", headline, highlight, description, illustration, stats }: AuthHeroProps) {
  const { t } = useTranslation();
  const copy =
    product === "core"
      ? {
          headline: `${t("auth.brand.headline0")} ${t("auth.brand.headline1")}`,
          highlight: t("auth.brand.priority"),
          desc: t("auth.brand.desc"),
        }
      : {
          headline: t(`auth.hero.${product}.headline`),
          highlight: t(`auth.hero.${product}.highlight`),
          desc: t(`auth.hero.${product}.desc`),
        };
  const items = stats ?? [
    { value: "99.9%", label: t("auth.brand.uptime") },
    { value: "50K+", label: t("auth.brand.users") },
    { value: "ISO 27001", label: t("auth.brand.certified") },
  ];

  return (
    <div className="relative flex h-full flex-col justify-between gap-10 overflow-hidden bg-[linear-gradient(160deg,#243552_0%,#263450_45%,#1c2d45_100%)] p-10 text-white xl:p-12">
      {/* dotted grid + warm glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.05)_1px,transparent_0)] [background-size:32px_32px]"
      />
      <div
        aria-hidden
        className="bg-brand-orange pointer-events-none absolute -bottom-24 -end-24 size-96 rounded-full opacity-20 blur-3xl"
      />

      <BrandMark product={product} className="relative" />

      <div className="relative space-y-4">
        <h2 className="text-4xl leading-tight font-extrabold text-white xl:text-[42px]">
          {headline ?? copy.headline}
          <br />
          <em className="text-brand-orange not-italic">{highlight ?? copy.highlight}</em>
        </h2>
        <p className="max-w-sm text-[14.5px] leading-relaxed text-white/60">{description ?? copy.desc}</p>
      </div>

      <div className="relative mx-auto grid h-56 w-full max-w-xs place-items-center">
        <StatusBadge dotClass="bg-status-success text-status-success" className="start-0 top-2">
          {t("auth.brand.protected")}
        </StatusBadge>
        <StatusBadge dotClass="bg-brand-orange text-brand-orange" className="end-0 top-2 hidden xl:flex">
          <bdi dir="ltr">256-bit SSL</bdi>
        </StatusBadge>
        {illustration ?? <ShieldIllustration className="text-brand-orange h-44 w-auto" />}
        <StatusBadge dotClass="bg-status-info text-status-info" className="start-3 bottom-2">
          {t("auth.brand.monitor")}
        </StatusBadge>
      </div>

      <div className="relative grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
        {items.map((s) => (
          <div key={s.label}>
            <div className="text-brand-orange text-xl font-extrabold">
              <bdi dir="ltr">{s.value}</bdi>
            </div>
            <div className="text-xs text-white/50">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface AuthLayoutProps extends AuthHeroProps {
  children: React.ReactNode;
  /** Hide the language/theme switches in the top bar. */
  hideControls?: boolean;
  /** Extra content for the top bar (inline end). */
  topBarActions?: React.ReactNode;
  className?: string;
}

/**
 * Two-panel auth card used by every Rgeeb product: navy hero (product accent) + form panel.
 * The hero hides below `lg`; the layout mirrors automatically in Arabic.
 */
function AuthTopBarPill() {
  const { i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const lang = (i18n.resolvedLanguage ?? i18n.language ?? "en").toLowerCase().startsWith("ar")
    ? "ar"
    : "en";

  const pillBtn = (active: boolean) =>
    cn(
      "inline-flex items-center justify-center gap-1.5 rounded-full border-0 px-3 py-1.5 text-[13px] font-bold leading-none tracking-[0.3px] transition-all cursor-pointer",
      active
        ? "bg-[#F97316] text-white shadow-[0_3px_14px_rgba(249,115,22,0.45)]"
        : "bg-transparent text-slate-500 hover:text-[#F97316] dark:text-slate-400",
    );

  const iconBtn = (active: boolean) =>
    cn(
      "inline-flex size-9 shrink-0 items-center justify-center rounded-full border-0 transition-all cursor-pointer",
      active
        ? "bg-[#F97316] text-white shadow-[0_3px_14px_rgba(249,115,22,0.45)]"
        : "bg-transparent text-slate-500 hover:text-[#F97316] dark:text-slate-400",
    );

  return (
    <div
      className="flex items-center gap-0.5 rounded-full border border-[#0f1e3a]/10 bg-white/90 p-1 shadow-[0_4px_24px_rgba(0,0,0,0.14)] backdrop-blur-xl transition-colors dark:border-white/10 dark:bg-[#0f1628]/90"
      suppressHydrationWarning
    >
      <button
        type="button"
        onClick={() => void i18n.changeLanguage("en")}
        className={pillBtn(lang === "en")}
        aria-label="English"
        aria-pressed={lang === "en"}
      >
        <Globe className="size-3.5" />
        EN
      </button>
      <button
        type="button"
        onClick={() => void i18n.changeLanguage("ar")}
        className={pillBtn(lang === "ar")}
        aria-label="العربية"
        aria-pressed={lang === "ar"}
      >
        <span className="text-[15px] leading-none">ع</span>
        AR
      </button>

      <div className="mx-1 h-5.5 w-px shrink-0 bg-[#0f1e3a]/12 dark:bg-white/12" />

      <button
        type="button"
        onClick={() => setTheme("light")}
        className={iconBtn(theme === "light")}
        aria-label="Light mode"
        aria-pressed={theme === "light"}
      >
        <Sun className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        className={iconBtn(theme === "dark")}
        aria-label="Dark mode"
        aria-pressed={theme === "dark"}
      >
        <Moon className="size-4" />
      </button>
    </div>
  );
}

export function AuthLayout({ children, hideControls, topBarActions, className, ...hero }: AuthLayoutProps) {
  return (
    <div
      className={cn(
        "relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[var(--auth-page-bg)] px-4 py-20 sm:px-6",
        "bg-[radial-gradient(ellipse_80%_60%_at_70%_-10%,rgba(249,115,22,0.12)_0%,transparent_60%),radial-gradient(ellipse_60%_50%_at_20%_110%,rgba(15,30,58,0.08)_0%,transparent_60%)]",
        "dark:bg-[radial-gradient(ellipse_80%_60%_at_70%_-10%,rgba(249,115,22,0.18)_0%,transparent_60%),radial-gradient(ellipse_60%_50%_at_20%_110%,rgba(15,30,58,0.5)_0%,transparent_60%)]",
        className,
      )}
    >
      {!hideControls && (
        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 py-4 sm:px-6">
          <BrandMark product={hero.product} className="lg:invisible" />
          <div className="flex items-center gap-2">
            {topBarActions}
            <AuthTopBarPill />
          </div>
        </div>
      )}

      <div className="bg-card relative grid w-full max-w-[1040px] overflow-hidden rounded-[28px] border border-border/60 shadow-[0_24px_64px_rgba(15,30,58,0.13),0_4px_16px_rgba(15,30,58,0.06)] lg:min-h-[630px] lg:grid-cols-[0.95fr_1.05fr] dark:bg-[#2e3f5c] dark:shadow-[0_32px_80px_rgba(0,0,0,0.6),0_4px_16px_rgba(0,0,0,0.4)]">
        <div className="hidden lg:block">
          <AuthHero {...hero} />
        </div>
        <div className="relative flex items-center justify-center px-6 py-10 sm:px-12 lg:px-14">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
