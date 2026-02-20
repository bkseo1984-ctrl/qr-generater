import { describe, expect, it } from "vitest";
import { isAuthed, requireAuth } from "./authGuards";

describe("auth guards", () => {
  it("detects authenticated state", () => {
    expect(isAuthed("user-1")).toBe(true);
    expect(isAuthed(null)).toBe(false);
  });

  it("returns redirect when user is missing", () => {
    expect(requireAuth(null)).toEqual({ ok: false, redirectTo: "/login" });
    expect(requireAuth("user-1")).toEqual({ ok: true });
  });
});
