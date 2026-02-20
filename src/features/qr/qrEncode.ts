import type { QrInput, WifiAuthType, WifiQrInput } from "./qrTypes";

function escapeWifiValue(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

function toWifiAuth(auth: WifiAuthType): WifiAuthType {
  return auth;
}

export function encodeWifiPayload(input: WifiQrInput): string {
  const ssid = input.ssid.trim();
  if (!ssid) {
    throw new Error("SSID is required");
  }

  if (input.auth !== "nopass" && !input.password) {
    throw new Error("Password is required for secured WiFi");
  }

  const auth = toWifiAuth(input.auth);
  const escapedSsid = escapeWifiValue(ssid);
  const escapedPassword = escapeWifiValue(input.password);
  const hidden = input.hidden ? "true" : "false";

  return `WIFI:T:${auth};S:${escapedSsid};P:${escapedPassword};H:${hidden};;`;
}

export function encodeQrPayload(input: QrInput): string {
  if (input.type === "url" || input.type === "text") {
    const value = input.value.trim();
    if (!value) {
      throw new Error("Value is required");
    }
    return value;
  }

  return encodeWifiPayload(input);
}

export function removeWifiPassword(payload: string): string {
  return payload.replace(/;P:[^;]*;/, ";P:;");
}
