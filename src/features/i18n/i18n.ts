import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import ko from "./locales/ko.json";
import en from "./locales/en.json";

const STORAGE_KEY = "qr-generator-language";

export function detectLanguage() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "ko" || saved === "en") {
    return saved;
  }
  return navigator.language.toLowerCase().startsWith("ko") ? "ko" : "en";
}

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: {
      ko: { translation: ko },
      en: { translation: en },
    },
    lng: detectLanguage(),
    fallbackLng: "ko",
    interpolation: { escapeValue: false },
  });
}

export function setLanguage(language: "ko" | "en") {
  localStorage.setItem(STORAGE_KEY, language);
  return i18n.changeLanguage(language);
}

export default i18n;
