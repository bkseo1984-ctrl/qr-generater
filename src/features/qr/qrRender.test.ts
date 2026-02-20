import { describe, expect, it, vi, beforeEach } from "vitest";

const mockAppend = vi.fn();
const mockGetRawData = vi.fn();
const mockDownload = vi.fn();

vi.mock("qr-code-styling", () => ({
  default: vi.fn().mockImplementation(() => ({
    append: mockAppend,
    getRawData: mockGetRawData,
    download: mockDownload,
    update: vi.fn(),
  })),
}));

import QRCodeStyling from "qr-code-styling";
import {
  createQrInstance,
  renderQrDataUrl,
  downloadQrPng,
} from "./qrRender";

describe("qrRender", () => {
  const options = {
    bgColor: "#ffffff",
    fgColor: "#000000",
    logoDataUrl: null as string | null,
    logoScale: 0.2,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetRawData.mockResolvedValue(new Blob(["mock"], { type: "image/png" }));
    mockDownload.mockResolvedValue(undefined);
    document.body.innerHTML = "";
  });

  it("createQrInstance calls QRCodeStyling with payload and options", () => {
    createQrInstance("hello", options);
    expect(QRCodeStyling).toHaveBeenCalledWith(
      expect.objectContaining({
        data: "hello",
        dotsOptions: { color: "#000000" },
        backgroundOptions: { color: "#ffffff" },
      })
    );
  });

  it("renderQrDataUrl returns data URL from getRawData", async () => {
    const dataUrl = await renderQrDataUrl("hello", options);
    expect(dataUrl).toMatch(/^data:image\/png;base64,/);
    expect(mockAppend).toHaveBeenCalled();
    expect(mockGetRawData).toHaveBeenCalledWith("png");
  });

  it("downloadQrPng calls download with scale-based size", async () => {
    await downloadQrPng("hello", options, 2, "custom.png");
    expect(QRCodeStyling).toHaveBeenCalledWith(
      expect.objectContaining({
        width: 512,
        height: 512,
        data: "hello",
      })
    );
    expect(mockDownload).toHaveBeenCalledWith({
      name: "custom",
      extension: "png",
    });
  });
});
