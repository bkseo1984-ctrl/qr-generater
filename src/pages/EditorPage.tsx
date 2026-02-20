import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { QrTypeTabs } from "../components/QREditor/QrTypeTabs";
import { UrlTextForm } from "../components/QREditor/UrlTextForm";
import { WifiForm } from "../components/QREditor/WifiForm";
import { QrPreview } from "../components/QREditor/QrPreview";
import { QrDownloadButton, type DownloadScale } from "../components/QREditor/QrDownloadButton";
import { LogoUploader } from "../components/QREditor/LogoUploader";
import { encodeQrPayload } from "../features/qr/qrEncode";
import { downloadQrPng } from "../features/qr/qrRender";
import type { QrInput, QrType, WifiAuthType } from "../features/qr/qrTypes";
import { useAuth } from "../features/auth/useAuth";
import { createHistoryApi } from "../features/history/historyApi";
import { isLowContrast } from "../lib/contrast";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Slider } from "../components/ui/slider";

type WifiFormState = {
  ssid: string;
  auth: WifiAuthType;
  password: string;
  hidden: boolean;
};

const DEFAULT_WIFI: WifiFormState = {
  ssid: "",
  auth: "WPA",
  password: "",
  hidden: false,
};

const defaultOptions = () => ({
  bgColor: "#ffffff",
  fgColor: "#000000",
  logoDataUrl: null as string | null,
  logoScale: 0.2,
});

export default function EditorPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const { userId } = useAuth();
  const historyApi = useMemo(() => createHistoryApi(), []);
  const [qrType, setQrType] = useState<QrType>("url");
  const [urlTextValue, setUrlTextValue] = useState("");
  const [wifi, setWifi] = useState<WifiFormState>(DEFAULT_WIFI);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [fgColor, setFgColor] = useState("#000000");
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoScale, setLogoScale] = useState(0.2);
  const [downloadScale, setDownloadScale] = useState<DownloadScale>(1);
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<"success" | "error" | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const selectedRecord = location.state?.historyRecord;
  const options = useMemo(
    () => ({ bgColor, fgColor, logoDataUrl, logoScale }),
    [bgColor, fgColor, logoDataUrl, logoScale]
  );
  const showContrastWarning = isLowContrast(bgColor, fgColor);

  const currentPayload = useMemo(() => {
    try {
      if (qrType === "url" || qrType === "text") {
        const v = urlTextValue.trim();
        return v || "";
      }
      if (qrType === "wifi") {
        if (!wifi.ssid.trim()) return "";
        if (wifi.auth !== "nopass" && !wifi.password.trim()) return "";
        return encodeQrPayload({
          type: "wifi",
          ssid: wifi.ssid,
          auth: wifi.auth,
          password: wifi.password,
          hidden: wifi.hidden,
        });
      }
      return "";
    } catch {
      return "";
    }
  }, [qrType, urlTextValue, wifi.ssid, wifi.auth, wifi.password, wifi.hidden]);

  const hasValidPayload = currentPayload.length > 0;

  useEffect(() => {
    if (!selectedRecord) return;
    const unescape = (s: string) => s.replace(/\\([\\;:"])/g, (_, c) => c);
    setQrType(selectedRecord.qrType);
    setBgColor(selectedRecord.options.bgColor);
    setFgColor(selectedRecord.options.fgColor);
    setLogoScale(selectedRecord.options.logoScale);
    setLogoDataUrl(selectedRecord.options.logoDataUrl ?? null);
    if (selectedRecord.qrType === "url" || selectedRecord.qrType === "text") {
      setUrlTextValue(selectedRecord.payload);
    } else {
      const m = selectedRecord.payload.match(/WIFI:T:(\w+);S:([^;]*);P:([^;]*);H:(true|false)/);
      if (m) {
        setWifi({
          ssid: unescape(m[2]),
          auth: m[1] as WifiAuthType,
          password: unescape(m[3]),
          hidden: m[4] === "true",
        });
      }
    }
  }, [selectedRecord]);

  function buildInput(): QrInput {
    if (qrType === "url") {
      return { type: "url", value: urlTextValue };
    }
    if (qrType === "text") {
      return { type: "text", value: urlTextValue };
    }
    return {
      type: "wifi",
      ssid: wifi.ssid,
      auth: wifi.auth,
      password: wifi.password,
      hidden: wifi.hidden,
    };
  }

  async function saveHistory() {
    const toSave = currentPayload;
    if (!userId || !toSave) return;
    setSaveMessage(null);
    setSaveError(null);
    try {
      await historyApi.save({
        userId,
        qrType,
        payload: toSave,
        options: { ...defaultOptions(), bgColor, fgColor, logoDataUrl, logoScale },
      });
      setSaveMessage("success");
    } catch (err) {
      setSaveMessage("error");
      setSaveError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <section className="grid gap-5">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{t("editor.title")}</h1>
        <p className="muted-text">
          URL, 텍스트, WiFi 정보를 빠르게 QR 코드로 만들고 저장하세요.
        </p>
      </div>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">QR 설정</CardTitle>
            <CardDescription>입력과 디자인 옵션을 조정하세요.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <QrTypeTabs
              value={qrType}
              onChange={setQrType}
              labels={{
                url: t("editor.type.url"),
                text: t("editor.type.text"),
                wifi: t("editor.type.wifi"),
              }}
            />
            {qrType === "url" || qrType === "text" ? (
              <UrlTextForm
                value={urlTextValue}
                label={qrType === "url" ? t("editor.url") : t("editor.text")}
                onChange={setUrlTextValue}
              />
            ) : (
              <WifiForm
                ssid={wifi.ssid}
                auth={wifi.auth}
                password={wifi.password}
                hidden={wifi.hidden}
                onChange={(next) => setWifi((prev) => ({ ...prev, ...next }))}
              />
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label>{t("editor.bgColor")}</Label>
                <Input
                  aria-label="bg-color"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-10 p-1"
                />
              </div>
              <div className="grid gap-2">
                <Label>{t("editor.fgColor")}</Label>
                <Input
                  aria-label="fg-color"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-10 p-1"
                />
              </div>
            </div>
            {showContrastWarning ? (
              <p role="alert" className="text-sm text-amber-600 dark:text-amber-400">
                {t("editor.contrastWarning")}
              </p>
            ) : null}
            <div className="grid gap-2">
              <Label>{t("editor.uploadLogo")}</Label>
              <LogoUploader onUploaded={setLogoDataUrl} />
            </div>
            <div className="grid gap-2">
              <Label>{t("editor.logoScale")}</Label>
              <Slider
                aria-label="logo-scale"
                min={0.1}
                max={0.4}
                step={0.05}
                value={[logoScale]}
                onValueChange={(values) => setLogoScale(values[0] ?? 0.2)}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <QrDownloadButton
                disabled={!hasValidPayload}
                scale={downloadScale}
                onScaleChange={setDownloadScale}
                onDownload={async (scale) => {
                  await downloadQrPng(currentPayload, options, scale);
                }}
              />
              {userId ? (
                <>
                  <Button
                    variant="outline"
                    type="button"
                    disabled={!hasValidPayload}
                    onClick={() => void saveHistory()}
                  >
                    {t("editor.saveHistory")}
                  </Button>
                  {saveMessage === "success" ? (
                    <span className="text-sm text-green-600 dark:text-green-400">
                      {t("editor.saveSuccess")}
                    </span>
                  ) : saveMessage === "error" ? (
                    <span className="flex flex-col gap-1 text-sm text-destructive" role="alert">
                      <span>
                        {t("editor.saveError")}
                        {saveError ? `: ${saveError}` : ""}
                      </span>
                      {saveError && (saveError.includes("qr_history") || saveError.includes("schema cache")) ? (
                        <span className="text-muted-foreground font-normal">{t("editor.saveErrorHintTable")}</span>
                      ) : saveError && (saveError.includes("bucket") || saveError.includes("storage") || saveError.includes("Storage")) ? (
                        <span className="text-muted-foreground font-normal">{t("editor.saveErrorHintStorage")}</span>
                      ) : null}
                    </span>
                  ) : null}
                </>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-3">
          {error ? (
            <p role="alert" className="alert-text">
              {error}
            </p>
          ) : null}
          <QrPreview payload={currentPayload} options={options} />
        </div>
      </div>
    </section>
  );
}
