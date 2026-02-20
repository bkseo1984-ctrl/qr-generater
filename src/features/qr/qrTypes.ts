export type QrType = "url" | "text" | "wifi";

export type WifiAuthType = "WPA" | "WEP" | "nopass";

export type UrlQrInput = {
  type: "url";
  value: string;
};

export type TextQrInput = {
  type: "text";
  value: string;
};

export type WifiQrInput = {
  type: "wifi";
  ssid: string;
  auth: WifiAuthType;
  password: string;
  hidden: boolean;
};

export type QrInput = UrlQrInput | TextQrInput | WifiQrInput;

export type QrRenderOptions = {
  bgColor: string;
  fgColor: string;
  logoDataUrl: string | null;
  logoScale: number;
};

export type QrHistoryRecord = {
  id: string;
  userId: string;
  qrType: QrType;
  payload: string;
  options: QrRenderOptions & {
    wifiPasswordRequired?: boolean;
    /** Storage 경로 (DB 저장용) */
    logoPath?: string | null;
    qrImagePath?: string | null;
    /** signed URL (목록 조회 시 채워짐, 미리보기용) */
    qrImageUrl?: string | null;
  };
  createdAt: string;
};
