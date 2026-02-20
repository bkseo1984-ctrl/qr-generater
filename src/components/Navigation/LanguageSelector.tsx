import { useTranslation } from "react-i18next";
import { setLanguage } from "../../features/i18n/i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

export function LanguageSelector() {
  const { i18n, t } = useTranslation();

  return (
    <Select
      value={i18n.language.startsWith("ko") ? "ko" : "en"}
      onValueChange={(value) => void setLanguage(value as "ko" | "en")}
    >
      <SelectTrigger aria-label="language-selector" className="h-9 min-w-28 bg-white">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="ko">{t("language.ko")}</SelectItem>
        <SelectItem value="en">{t("language.en")}</SelectItem>
      </SelectContent>
    </Select>
  );
}
