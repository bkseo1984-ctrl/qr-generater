import QRCodeStyling from "qr-code-styling";
import type { QrRenderOptions } from "./qrTypes";

const PREVIEW_SIZE = 320;
const BASE_DOWNLOAD_SIZE = 256;

type StylingOptions = {
  width: number;
  height: number;
  data: string;
  margin: number;
  qrOptions: { errorCorrectionLevel: "L" | "M" | "Q" | "H" };
  dotsOptions: { color: string };
  backgroundOptions: { color: string };
  image?: string;
  imageOptions?: { hideBackgroundDots: boolean; imageSize: number; margin: number };
};

function toStylingOptions(
  payload: string,
  options: QrRenderOptions,
  size: number = PREVIEW_SIZE
): StylingOptions {
  return {
    width: size,
    height: size,
    data: payload,
    margin: 8,
    qrOptions: { errorCorrectionLevel: "Q" as const },
    dotsOptions: { color: options.fgColor },
    backgroundOptions: { color: options.bgColor },
    image: options.logoDataUrl ?? undefined,
    imageOptions: {
      hideBackgroundDots: Boolean(options.logoDataUrl),
      imageSize: options.logoDataUrl
        ? Math.min(0.5, Math.max(0.1, options.logoScale))
        : 0.4,
      margin: options.logoDataUrl ? 4 : 0,
    },
  };
}

/**
 * Tech Spec: QR 렌더링은 qr-code-styling으로 처리.
 * 미리보기/데이터 URL용 인스턴스를 생성한다.
 */
export function createQrInstance(
  payload: string,
  options: QrRenderOptions,
  size: number = PREVIEW_SIZE
): QRCodeStyling {
  return new QRCodeStyling(toStylingOptions(payload, options, size));
}

/**
 * 기존 호환: payload + options로 데이터 URL 생성.
 */
export async function renderQrDataUrl(
  payload: string,
  options: QrRenderOptions
): Promise<string> {
  const qr = createQrInstance(payload, options, PREVIEW_SIZE);
  const container = document.createElement("div");
  container.style.setProperty("position", "absolute");
  container.style.setProperty("left", "-9999px");
  document.body.appendChild(container);
  qr.append(container);
  const blob = (await qr.getRawData("png")) as Blob | undefined;
  document.body.removeChild(container);
  if (!blob) {
    throw new Error("QR render failed");
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * QR 코드를 PNG Blob으로 반환 (Storage 업로드 등에 사용).
 */
export async function getQrPngBlob(
  payload: string,
  options: QrRenderOptions,
  size: number = BASE_DOWNLOAD_SIZE
): Promise<Blob> {
  const qr = createQrInstance(payload, options, size);
  const container = document.createElement("div");
  container.style.setProperty("position", "absolute");
  container.style.setProperty("left", "-9999px");
  document.body.appendChild(container);
  qr.append(container);
  const blob = (await qr.getRawData("png")) as Blob | undefined;
  document.body.removeChild(container);
  if (!blob) {
    throw new Error("QR render failed");
  }
  return blob;
}

/**
 * Tech Spec: 다운로드 PNG, (초안) 1x/2x 스케일.
 * scale: 1 = BASE_DOWNLOAD_SIZE, 2 = 2*BASE_DOWNLOAD_SIZE
 */
export async function downloadQrPng(
  payload: string,
  options: QrRenderOptions,
  scale: 1 | 2 = 1,
  filename = "qr-code.png"
): Promise<void> {
  const size = BASE_DOWNLOAD_SIZE * scale;
  const qr = createQrInstance(payload, options, size);
  const container = document.createElement("div");
  container.style.setProperty("position", "absolute");
  container.style.setProperty("left", "-9999px");
  document.body.appendChild(container);
  qr.append(container);
  await qr.download({ name: filename.replace(/\.png$/i, ""), extension: "png" });
  document.body.removeChild(container);
}
