import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getEnv } from "./env";

let cachedClient: SupabaseClient | null | undefined;

/**
 * Supabase anon key. 지원 순서:
 * - VITE_SUPABASE_ANON_KEY (기존)
 * - VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY (Supabase 대시보드 발급 키)
 */
function getAnonKey(): string | undefined {
  return getEnv("VITE_SUPABASE_ANON_KEY") ?? getEnv("VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY");
}

export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient !== undefined) {
    return cachedClient;
  }

  const url = getEnv("VITE_SUPABASE_URL");
  const anonKey = getAnonKey();

  if (!url || !anonKey) {
    cachedClient = null;
    return cachedClient;
  }

  cachedClient = createClient(url, anonKey);
  return cachedClient;
}
