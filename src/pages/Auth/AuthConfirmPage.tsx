import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getSupabaseClient } from "../../lib/supabaseClient";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";

/**
 * Supabase 이메일 인증 링크 클릭 후 리다이렉트되는 페이지.
 * URL hash에서 토큰을 읽어 세션을 복원한 뒤 홈 또는 로그인으로 이동한다.
 */
export default function AuthConfirmPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [status, setStatus] = useState<"checking" | "done">("checking");

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setStatus("done");
      navigate("/login", { replace: true, state: { emailVerified: true } });
      return;
    }
    const supabaseClient = client;

    let cancelled = false;

    async function finishConfirm() {
      const {
        data: { session },
      } = await supabaseClient.auth.getSession();
      if (cancelled) return;
      setStatus("done");
      if (session) {
        navigate("/", { replace: true });
      } else {
        navigate("/login", { replace: true, state: { emailVerified: true } });
      }
    }

    void finishConfirm();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return (
    <Card className="mx-auto mt-5 max-w-[460px]">
      <CardHeader>
        <CardTitle>{t("auth.confirm.title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          {status === "checking" ? t("auth.confirm.checking") : t("auth.confirm.redirecting")}
        </p>
      </CardContent>
    </Card>
  );
}
