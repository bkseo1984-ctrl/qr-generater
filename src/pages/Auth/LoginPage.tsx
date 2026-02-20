import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../features/auth/useAuth";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

type LocationState = { fromSignup?: boolean; email?: string; emailVerified?: boolean } | null;

export default function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!state || (!state.fromSignup && !state.emailVerified)) return;
    if (state.email) setEmail(state.email);
    if (state.fromSignup) setInfoMessage(t("auth.login.alreadyRegistered"));
    else setInfoMessage(t("auth.login.emailVerified"));
    navigate(location.pathname + location.search, { replace: true, state: {} });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await login(email, password);
      const returnTo = searchParams.get("returnTo") ?? "/";
      navigate(returnTo);
    } catch (unknownError) {
      const message = unknownError instanceof Error ? unknownError.message : "로그인 실패";
      setError(message);
    }
  }

  return (
    <Card className="mx-auto mt-5 max-w-[460px]">
      <CardHeader>
        <CardTitle>{t("auth.login")}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-3">
          <div className="grid gap-2">
            <Label>{t("auth.email")}</Label>
            <Input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
          <div className="grid gap-2">
            <Label>{t("auth.password")}</Label>
            <Input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </div>
          <Button>{t("auth.submit")}</Button>
          {infoMessage ? <p className="text-sm text-primary">{infoMessage}</p> : null}
          {error ? (
            <p role="alert" className="alert-text">
              {error}
            </p>
          ) : null}
          <p className="text-sm text-muted-foreground">
            {t("auth.noAccount")}{" "}
            <Link className="text-primary underline-offset-4 hover:underline" to="/signup">
              {t("auth.signup")}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
