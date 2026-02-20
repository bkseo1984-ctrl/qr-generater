import { PropsWithChildren, createContext, useContext, useMemo } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseClient } from "../../lib/supabaseClient";

type SupabaseContextValue = {
  client: SupabaseClient | null;
};

const SupabaseContext = createContext<SupabaseContextValue>({ client: null });

export function SupabaseProvider({ children }: PropsWithChildren) {
  const value = useMemo(() => ({ client: getSupabaseClient() }), []);
  return <SupabaseContext.Provider value={value}>{children}</SupabaseContext.Provider>;
}

export function useSupabaseClient() {
  return useContext(SupabaseContext).client;
}
