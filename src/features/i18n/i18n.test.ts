import { describe, expect, it } from "vitest";
import i18n, { setLanguage } from "./i18n";

describe("i18n", () => {
  it("falls back to ko for missing key", () => {
    const value = i18n.t("missing.translation.key");
    expect(value).toBe("missing.translation.key");
  });

  it("changes language and stores preference", async () => {
    await setLanguage("en");
    expect(localStorage.getItem("qr-generator-language")).toBe("en");
    expect(i18n.t("editor.title")).toBe("QR Editor");
  });
});
