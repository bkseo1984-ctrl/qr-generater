import { PropsWithChildren } from "react";
import "../../features/i18n/i18n";

export function I18nProvider({ children }: PropsWithChildren) {
  return <>{children}</>;
}
