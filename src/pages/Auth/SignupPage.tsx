import { FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/useAuth";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

export default function SignupPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [showVerifyLoginLink, setShowVerifyLoginLink] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const result = await signup(email, password);
      if (result.alreadyRegistered) {
        navigate("/login", { state: { fromSignup: true, email } });
        return;
      }
      const needsVerify = result.needsEmailVerification;
      setMessage(needsVerify ? t("auth.signup.verifyMessage") : t("auth.signup.successMessage"));
      setShowVerifyLoginLink(needsVerify);
      if (!needsVerify) {
        navigate("/");
      }
    } catch (unknownError) {
      const nextError = unknownError instanceof Error ? unknownError.message : "회원가입 실패";
      setError(nextError);
    }
  }

  return (
    <Card className="mx-auto mt-5 max-w-[460px]">
      <CardHeader>
        <CardTitle>{t("auth.signup")}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-3">
          <div className="grid gap-2">
            <Label>{t("auth.email")}</Label>
            <Input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
          <div className="grid gap-2">
            <Label>{t("auth.password")}</Label>
            <Input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </div>
          <Button>{t("auth.submit")}</Button>
          {message ? (
            <p className="text-sm text-muted-foreground">
              {message}
              {showVerifyLoginLink && (
                <>
                  {" "}
                  <Link className="text-primary underline-offset-4 hover:underline" to="/login">
                    {t("auth.signup.goToLogin")}
                  </Link>
                </>
              )}
            </p>
          ) : null}
          {showVerifyLoginLink ? (
            <p className="text-xs text-muted-foreground">{t("auth.signup.noEmailHint")}</p>
          ) : null}
          {error ? (
            <p role="alert" className="alert-text">
              {error}
            </p>
          ) : null}
          <p className="text-sm text-muted-foreground">
            {t("auth.hasAccount")}{" "}
            <Link className="text-primary underline-offset-4 hover:underline" to="/login">
              {t("auth.login")}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
