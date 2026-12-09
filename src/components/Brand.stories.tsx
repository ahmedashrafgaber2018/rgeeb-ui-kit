import type { Meta, StoryObj } from "@storybook/react-vite";
import { useTranslation } from "react-i18next";
import { BrandMark, Logo } from "./brand/Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";

function Brand() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-8">
      <section className="flex flex-wrap items-center gap-8">
        <BrandMark />
        <BrandMark product="voice" />
        <BrandMark product="doork" />
        <BrandMark product="office" />
        <BrandMark product="doork" compact />
      </section>
      <section className="bg-sidebar text-sidebar-foreground flex items-center gap-6 rounded-xl p-4">
        <BrandMark product="doork" />
        <span className="text-sm opacity-70">On the navy sidebar</span>
      </section>
      <section className="flex items-center gap-4">
        <Logo />
        <span className="text-muted-foreground text-sm">
          Image logo — products copy <code>@rgeeb/ui/assets/logo-*.png</code> to <code>/public</code>
        </span>
      </section>
      <section className="flex items-center gap-2">
        <LanguageSwitcher />
        <LanguageSwitcher variant="toggle" />
        <ThemeToggle />
        <span className="text-muted-foreground ms-4 text-sm">{t("auth.login.welcome")}</span>
      </section>
    </div>
  );
}

const meta: Meta<typeof Brand> = { title: "Foundations/Brand & switches", component: Brand };
export default meta;

export const All: StoryObj<typeof Brand> = {};
