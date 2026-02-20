import { getSupabaseClient } from "../../lib/supabaseClient";

const BUCKET_LOGOS = "qr-logos";
const BUCKET_QR_IMAGES = "qr-images";
const SIGNED_URL_EXPIRES_IN = 3600;

/**
 * Storage 경로: user/{userId}/{historyId}_logo.webp
 */
export function logoStoragePath(userId: string, historyId: string): string {
  return `user/${userId}/${historyId}_logo.webp`;
}

/**
 * Storage 경로: user/{userId}/{historyId}.png
 */
export function qrImageStoragePath(userId: string, historyId: string): string {
  return `user/${userId}/${historyId}.png`;
}

/**
 * data URL을 Blob으로 변환.
 */
export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mime = header.match(/:(.*?);/)?.[1] ?? "image/png";
  const bytes = atob(base64);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    arr[i] = bytes.charCodeAt(i);
  }
  return new Blob([arr], { type: mime });
}

/**
 * 로고 이미지를 Storage에 업로드. (Tech Spec: qr-logos, 512x512 이하 등)
 */
export async function uploadLogo(
  userId: string,
  historyId: string,
  dataUrl: string
): Promise<string> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase not configured");
  }
  const blob = dataUrlToBlob(dataUrl);
  const path = logoStoragePath(userId, historyId);
  const { error } = await supabase.storage.from(BUCKET_LOGOS).upload(path, blob, {
    contentType: blob.type || "image/webp",
    upsert: true,
  });
  if (error) {
    throw new Error(error.message);
  }
  return path;
}

/**
 * QR PNG 이미지를 Storage에 업로드.
 */
export async function uploadQrImage(
  userId: string,
  historyId: string,
  blob: Blob
): Promise<string> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase not configured");
  }
  const path = qrImageStoragePath(userId, historyId);
  const { error } = await supabase.storage.from(BUCKET_QR_IMAGES).upload(path, blob, {
    contentType: "image/png",
    upsert: true,
  });
  if (error) {
    throw new Error(error.message);
  }
  return path;
}

/**
 * private 버킷 파일의 signed URL 발급 (미리보기/썸네일용).
 */
export async function getSignedUrl(
  bucket: string,
  path: string,
  expiresIn: number = SIGNED_URL_EXPIRES_IN
): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

export async function getLogoSignedUrl(path: string): Promise<string | null> {
  return getSignedUrl(BUCKET_LOGOS, path);
}

export async function getQrImageSignedUrl(path: string): Promise<string | null> {
  return getSignedUrl(BUCKET_QR_IMAGES, path);
}
