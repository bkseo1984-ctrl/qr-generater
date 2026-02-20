import { getSupabaseClient } from "../../lib/supabaseClient";
import { getQrPngBlob } from "../qr/qrRender";
import type { QrHistoryRecord } from "../qr/qrTypes";
import type { HistoryApi, SaveHistoryInput } from "./historyTypes";
import {
  uploadLogo,
  uploadQrImage,
  getLogoSignedUrl,
  getQrImageSignedUrl,
} from "../storage/storageApi";

const STORAGE_KEY = "qr-generator-history";

function loadLocalHistory(): QrHistoryRecord[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }
  return JSON.parse(raw) as QrHistoryRecord[];
}

function saveLocalHistory(records: QrHistoryRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function buildRecord(input: SaveHistoryInput): Omit<QrHistoryRecord, "createdAt"> {
  return {
    id: crypto.randomUUID(),
    userId: input.userId,
    qrType: input.qrType,
    payload: input.payload,
    options: {
      ...input.options,
      wifiPasswordRequired: input.qrType === "wifi",
    },
    createdAt: "", // filled from DB
  };
}

export function createHistoryApi(): HistoryApi {
  const supabase = getSupabaseClient();

  return {
    async listByUser(userId: string) {
      if (!supabase) {
        return loadLocalHistory()
          .filter((item) => item.userId === userId)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      }

      const { data, error } = await supabase
        .from("qr_history")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      const rows = (data ?? []) as Array<{
        id: string;
        user_id: string;
        qr_type: string;
        payload: string;
        options: Record<string, unknown> | null;
        created_at: string;
      }>;

      const records: QrHistoryRecord[] = await Promise.all(
        rows.map(async (row) => {
          const opts = row.options ?? {};
          const logoPath = (opts.logoPath as string) ?? null;
          const qrImagePath = (opts.qrImagePath as string) ?? null;

          const [logoDataUrlResolved, qrImageUrlResolved] = await Promise.all([
            logoPath ? getLogoSignedUrl(logoPath) : Promise.resolve(null),
            qrImagePath ? getQrImageSignedUrl(qrImagePath) : Promise.resolve(null),
          ]);

          return {
            id: row.id,
            userId: row.user_id,
            qrType: row.qr_type,
            payload: row.payload,
            options: {
              bgColor: (opts.bgColor as string) ?? "#ffffff",
              fgColor: (opts.fgColor as string) ?? "#000000",
              logoDataUrl: logoDataUrlResolved ?? (opts.logoDataUrl as string) ?? null,
              logoScale: typeof opts.logoScale === "number" ? opts.logoScale : 0.2,
              wifiPasswordRequired: opts.wifiPasswordRequired as boolean | undefined,
              logoPath: logoPath ?? null,
              qrImagePath: qrImagePath ?? null,
              qrImageUrl: qrImageUrlResolved ?? null,
            },
            createdAt: row.created_at,
          };
        })
      );

      return records;
    },
    async save(input: SaveHistoryInput) {
      const record = buildRecord(input);
      const historyId = record.id;

      if (!supabase) {
        const fullRecord: QrHistoryRecord = {
          ...record,
          createdAt: new Date().toISOString(),
        };
        const current = loadLocalHistory();
        current.push(fullRecord);
        saveLocalHistory(current);
        return fullRecord;
      }

      let logoPath: string | null = null;
      let qrImagePath: string | null = null;

      if (input.options.logoDataUrl) {
        try {
          logoPath = await uploadLogo(input.userId, historyId, input.options.logoDataUrl);
        } catch {
          // 로고 업로드 실패 시 경로 없이 저장
        }
      }

      try {
        const qrBlob = await getQrPngBlob(input.payload, input.options, 256);
        qrImagePath = await uploadQrImage(input.userId, historyId, qrBlob);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        throw new Error(`QR 이미지 저장 실패: ${msg}`);
      }

      const optionsForDb = JSON.parse(
        JSON.stringify({
          bgColor: record.options.bgColor ?? "#ffffff",
          fgColor: record.options.fgColor ?? "#000000",
          logoPath,
          logoScale: record.options.logoScale ?? 0.2,
          wifiPasswordRequired: record.options.wifiPasswordRequired ?? record.qrType === "wifi",
          qrImagePath,
        })
      );

      const { data, error } = await supabase
        .from("qr_history")
        .insert({
          id: historyId,
          user_id: record.userId,
          qr_type: record.qrType,
          payload: record.payload,
          options: optionsForDb,
        })
        .select("*")
        .single();

      if (error) {
        const msg = error.message || String(error);
        throw new Error(msg);
      }

      const opts = data.options as Record<string, unknown> | null;
      return {
        id: data.id,
        userId: data.user_id,
        qrType: data.qr_type,
        payload: data.payload,
        options: {
          bgColor: (opts?.bgColor as string) ?? "#ffffff",
          fgColor: (opts?.fgColor as string) ?? "#000000",
          logoDataUrl: input.options.logoDataUrl ?? null,
          logoScale: typeof opts?.logoScale === "number" ? opts.logoScale : 0.2,
          wifiPasswordRequired: opts?.wifiPasswordRequired as boolean | undefined,
          logoPath: (opts?.logoPath as string) ?? null,
          qrImagePath: (opts?.qrImagePath as string) ?? null,
        },
        createdAt: data.created_at,
      } as QrHistoryRecord;
    },
  };
}
