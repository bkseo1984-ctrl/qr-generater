import type { QrHistoryRecord } from "../qr/qrTypes";

export type SaveHistoryInput = Omit<QrHistoryRecord, "id" | "createdAt">;

export type HistoryApi = {
  listByUser(userId: string): Promise<QrHistoryRecord[]>;
  save(input: SaveHistoryInput): Promise<QrHistoryRecord>;
};
