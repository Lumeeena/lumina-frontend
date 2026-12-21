// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const i18n = vi.hoisted(() => ({
  getLocale: vi.fn(() => "en"),
  setLocale: vi.fn(),
}));

const router = vi.hoisted(() => ({
  refresh: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => router,
}));

vi.mock("@/lib/i18n", () => i18n);

import LocaleSwitcher, { SUPPORTED_LOCALES } from "./LocaleSwitcher";

afterEach(() => {
  cleanup();
  i18n.getLocale.mockClear();
  i18n.setLocale.mockClear();
  router.refresh.mockClear();
  localStorage.clear();
  document.cookie = "lumina-locale=; path=/; max-age=0";
});

describe("LocaleSwitcher", () => {
  it("shows the current locale and every supported option", () => {
    render(<LocaleSwitcher />);

    const select = screen.getByRole("combobox", { name: "Select language" });
    expect(select).toHaveValue("en");
    expect(screen.getAllByRole("option")).toHaveLength(SUPPORTED_LOCALES.length);
  });

  it("changes locale and persists the selection", async () => {
    render(<LocaleSwitcher />);
    const select = screen.getByRole("combobox", { name: "Select language" });

    await userEvent.setup().selectOptions(select, "ja");

    expect(select).toHaveValue("ja");
    expect(i18n.setLocale).toHaveBeenCalledWith("ja");
    expect(localStorage.getItem("lumina-locale")).toBe("ja");
    expect(document.cookie).toContain("lumina-locale=ja");
    expect(new URL(window.location.href).searchParams.get("locale")).toBe("ja");
    expect(router.refresh).toHaveBeenCalledOnce();
  });

});
