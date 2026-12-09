import { act, render, screen, waitFor } from "@testing-library/react";
import { RgeebProvider } from "../providers/RgeebProvider";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { renderWithKit } from "../test/render";
import { createI18n, getLanguageInitScript, kitMessages, mergeMessages } from "./createI18n";

describe("createI18n", () => {
  it("merges product messages over kit messages", () => {
    const i18n = createI18n({
      lng: "en",
      syncDocument: false,
      resources: { en: { common: { save: "Save ticket" }, doork: { title: "Queue" } } },
    });
    expect(i18n.t("common.save")).toBe("Save ticket");
    expect(i18n.t("doork.title")).toBe("Queue");
    expect(i18n.t("common.cancel")).toBe(kitMessages.en.common.cancel);
  });

  it("sets dir/lang on <html> and follows language changes", async () => {
    const i18n = createI18n({ lng: "ar", storageKey: "t.lang" });
    expect(document.documentElement.dir).toBe("rtl");
    expect(document.documentElement.lang).toBe("ar");
    await act(() => i18n.changeLanguage("en"));
    expect(document.documentElement.dir).toBe("ltr");
    expect(localStorage.getItem("t.lang")).toBe("en");
  });

  it("reads the stored language when lng is not given", () => {
    localStorage.setItem("stored.lang", "ar");
    const i18n = createI18n({ storageKey: "stored.lang", syncDocument: false, detection: "immediate" });
    expect(i18n.language).toBe("ar");
  });

  it("defers the stored language until RgeebProvider mounts (SSR-safe hydration)", async () => {
    localStorage.setItem("ssr.lang", "ar");
    const i18n = createI18n({ storageKey: "ssr.lang" });
    expect(i18n.language).toBe("en");
    render(
      <RgeebProvider i18n={i18n} toaster={false}>
        <span>x</span>
      </RgeebProvider>,
    );
    await waitFor(() => expect(i18n.language).toBe("ar"));
    expect(document.documentElement.dir).toBe("rtl");
  });

  it("deep merges without mutating inputs", () => {
    const base = { a: { b: 1, c: 2 } };
    const merged = mergeMessages(base, { a: { c: 3 } });
    expect(merged).toEqual({ a: { b: 1, c: 3 } });
    expect(base.a.c).toBe(2);
  });

  it("builds an init script with the storage key", () => {
    expect(getLanguageInitScript({ storageKey: "voice.language" })).toContain('"voice.language"');
  });
});

describe("LanguageSwitcher", () => {
  it("toggle variant switches to Arabic and flips the document", async () => {
    renderWithKit(<LanguageSwitcher variant="toggle" />);
    await userEvent.click(screen.getByRole("button", { name: "Change language" }));
    expect(document.documentElement.dir).toBe("rtl");
    expect(screen.getByRole("button", { name: "تغيير اللغة" })).toHaveTextContent("English");
  });
});
