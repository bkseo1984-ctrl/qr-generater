import { FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../features/auth/useAuth";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    try {
      await resetPassword(email);
      setMessage(t("auth.reset.successMessage"));
    } catch {
      setMessage(t("auth.reset.errorMessage"));
    }
  }

  return (
    <Card className="mx-auto mt-5 max-w-[460px]">
      <CardHeader>
        <CardTitle>{t("auth.reset")}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-3">
          <div className="grid gap-2">
            <Label>{t("auth.email")}</Label>
            <Input value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          <Button>{t("auth.submit")}</Button>
          {message ? <p className="muted-text">{message}</p> : null}
        </form>
      </CardContent>
    </Card>
  );
}
