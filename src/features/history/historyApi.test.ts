import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../lib/supabaseClient", () => ({
  getSupabaseClient: () => null,
}));

import { createHistoryApi } from "./historyApi";

describe("historyApi", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("stores and reads only own records", async () => {
    const api = createHistoryApi();
    await api.save({
      userId: "user-a",
      qrType: "url",
      payload: "https://a.com",
      options: { bgColor: "#fff", fgColor: "#000", logoDataUrl: null, logoScale: 0.2 },
    });
    await api.save({
      userId: "user-b",
      qrType: "text",
      payload: "hello",
      options: { bgColor: "#fff", fgColor: "#000", logoDataUrl: null, logoScale: 0.2 },
    });

    const list = await api.listByUser("user-a");
    expect(list).toHaveLength(1);
    expect(list[0].userId).toBe("user-a");
  });

  it("stores wifi payload including password", async () => {
    const api = createHistoryApi();
    const record = await api.save({
      userId: "user-a",
      qrType: "wifi",
      payload: "WIFI:T:WPA;S:Office;P:secret;H:false;;",
      options: { bgColor: "#fff", fgColor: "#000", logoDataUrl: null, logoScale: 0.2 },
    });
    expect(record.payload).toBe("WIFI:T:WPA;S:Office;P:secret;H:false;;");
    expect(record.options.wifiPasswordRequired).toBe(true);
  });
});
