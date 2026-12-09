import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getThemeInitScript, ThemeProvider, useTheme } from "./ThemeProvider";

function Probe() {
  const { theme, toggle } = useTheme();
  return (
    <button type="button" onClick={toggle}>
      {theme}
    </button>
  );
}

describe("ThemeProvider", () => {
  it("toggles the dark class on <html> and persists the choice", () => {
    document.documentElement.classList.remove("dark");
    render(
      <ThemeProvider storageKey="test.theme">
        <Probe />
      </ThemeProvider>,
    );
    const btn = screen.getByRole("button");
    expect(btn).toHaveTextContent("light");

    act(() => btn.click());

    expect(btn).toHaveTextContent("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("test.theme")).toBe("dark");
    expect(document.cookie).toContain("test.theme=dark");
  });

  it("throws a helpful error outside the provider", () => {
    expect(() => render(<Probe />)).toThrow(/ThemeProvider/);
  });

  it("builds an init script that uses the given storage key", () => {
    expect(getThemeInitScript({ storageKey: "doork.theme" })).toContain('"doork.theme"');
  });
});
