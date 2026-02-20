import { useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "../../lib/supabaseClient";

const STORAGE_KEY = "qr-generator-local-user";

type AuthState = {
  userId: string | null;
  email: string | null;
  loading: boolean;
};

export type SignupResult = {
  needsEmailVerification: boolean;
  alreadyRegistered: boolean;
};

export function useAuth() {
  const [state, setState] = useState<AuthState>({ userId: null, email: null, loading: true });
  const supabase = useMemo(() => getSupabaseClient(), []);

  useEffect(() => {
    if (!supabase) {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as { userId: string; email: string };
          setState({ userId: parsed.userId, email: parsed.email, loading: false });
        } catch {
          setState({ userId: null, email: null, loading: false });
        }
      } else {
        setState({ userId: null, email: null, loading: false });
      }
      return;
    }

    function updateFromSession(session: { user: { id: string; email?: string | null } } | null) {
      setState((prev) => ({
        ...prev,
        userId: session?.user?.id ?? null,
        email: session?.user?.email ?? null,
        loading: false,
      }));
    }

    void supabase.auth.getSession().then(({ data }) => {
      updateFromSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      updateFromSession(session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  async function login(email: string, password: string) {
    if (!supabase) {
      const userId = `local-${email}`;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ userId, email }));
      setState({ userId, email, loading: false });
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      throw error;
    }
    const session = await supabase.auth.getSession();
    setState({
      userId: session.data.session?.user.id ?? null,
      email: session.data.session?.user.email ?? null,
      loading: false,
    });
  }

  async function signup(email: string, password: string): Promise<SignupResult> {
    if (!supabase) {
      const userId = `local-${email}`;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ userId, email }));
      setState({ userId, email, loading: false });
      return { needsEmailVerification: false, alreadyRegistered: false };
    }

    const redirectTo = typeof window !== "undefined" ? `${window.location.origin}/auth/confirm` : undefined;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      ...(redirectTo ? { options: { emailRedirectTo: redirectTo } } : {}),
    });
    if (error) {
      throw error;
    }

    const alreadyRegistered = (data.user?.identities?.length ?? 0) === 0;
    if (alreadyRegistered) {
      return { needsEmailVerification: false, alreadyRegistered: true };
    }

    setState({
      userId: data.session?.user.id ?? null,
      email: data.session?.user.email ?? null,
      loading: false,
    });

    return {
      needsEmailVerification: !data.session,
      alreadyRegistered: false,
    };
  }

  async function logout() {
    if (!supabase) {
      localStorage.removeItem(STORAGE_KEY);
      setState({ userId: null, email: null, loading: false });
      return;
    }
    await supabase.auth.signOut();
    setState({ userId: null, email: null, loading: false });
  }

  async function resetPassword(email: string) {
    if (!supabase) {
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) {
      throw error;
    }
  }

  return {
    ...state,
    login,
    signup,
    logout,
    resetPassword,
  };
}
