import { describe, expect, it } from "vitest";
import { encodeQrPayload, encodeWifiPayload, removeWifiPassword } from "./qrEncode";

describe("qrEncode", () => {
  it("encodes url and text payload", () => {
    expect(encodeQrPayload({ type: "url", value: "https://example.com" })).toBe("https://example.com");
    expect(encodeQrPayload({ type: "text", value: "hello" })).toBe("hello");
  });

  it("encodes wifi payload format", () => {
    expect(
      encodeWifiPayload({
        type: "wifi",
        ssid: "OfficeWiFi",
        auth: "WPA",
        password: "pass123",
        hidden: false,
      }),
    ).toBe("WIFI:T:WPA;S:OfficeWiFi;P:pass123;H:false;;");
  });

  it("throws for missing required values", () => {
    expect(() => encodeQrPayload({ type: "url", value: "" })).toThrow();
    expect(() =>
      encodeWifiPayload({
        type: "wifi",
        ssid: "A",
        auth: "WPA",
        password: "",
        hidden: false,
      }),
    ).toThrow();
  });

  it("removes wifi password from payload", () => {
    expect(removeWifiPassword("WIFI:T:WPA;S:Office;P:topsecret;H:false;;")).toBe("WIFI:T:WPA;S:Office;P:;H:false;;");
  });
});
