import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../features/auth/useAuth";
import { createHistoryApi } from "../features/history/historyApi";
import { downloadQrPng } from "../features/qr/qrRender";
import type { QrHistoryRecord } from "../features/qr/qrTypes";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";

export default function HistoryPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { userId } = useAuth();
  const historyApi = useMemo(() => createHistoryApi(), []);
  const [records, setRecords] = useState<QrHistoryRecord[]>([]);

  useEffect(() => {
    if (!userId) {
      return;
    }
    void historyApi.listByUser(userId).then(setRecords);
  }, [historyApi, userId]);

  if (!userId) {
    return null;
  }

  return (
    <section className="grid gap-4">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{t("history.title")}</h1>
        <p className="muted-text">
          저장한 QR 설정을 빠르게 다시 사용할 수 있습니다.
        </p>
      </div>
      {records.length === 0 ? (
        <Card><CardContent className="pt-6"><p className="muted-text m-0">{t("history.empty")}</p></CardContent></Card>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0">
          {records.map((record) => (
            <li key={record.id}>
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base">
                      <Badge variant="secondary">{record.qrType.toUpperCase()}</Badge>
                    </CardTitle>
                    <span className="text-xs text-muted-foreground">
                  {new Date(record.createdAt).toLocaleString()}
                </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {record.options.qrImageUrl ? (
                    <div className="flex justify-center">
                      <img
                        src={record.options.qrImageUrl}
                        alt="QR"
                        className="h-24 w-24 rounded border object-contain"
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => navigate("/", { state: { historyRecord: record } })}>
                      {t("history.reuse")}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => void downloadQrPng(record.payload, record.options)}>
                      {t("history.download")}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
