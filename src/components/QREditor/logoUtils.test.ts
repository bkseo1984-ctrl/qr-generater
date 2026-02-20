import { describe, expect, it } from "vitest";
import { validateLogoFile } from "./logoUtils";

describe("logo validation", () => {
  it("rejects unsupported file type", () => {
    const file = new File(["abc"], "logo.gif", { type: "image/gif" });
    expect(validateLogoFile(file)).toContain("지원하지 않는");
  });

  it("rejects oversized files", () => {
    const file = new File([new Uint8Array(300 * 1024)], "logo.png", { type: "image/png" });
    expect(validateLogoFile(file)).toContain("256KB");
  });

  it("accepts valid files", () => {
    const file = new File([new Uint8Array(1024)], "logo.png", { type: "image/png" });
    expect(validateLogoFile(file)).toBeNull();
  });
});
