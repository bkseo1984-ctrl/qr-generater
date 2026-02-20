import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Menu } from "lucide-react";
import { LanguageSelector } from "./LanguageSelector";
import { useAuth } from "../../features/auth/useAuth";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";

const BREAKPOINT = 768;

/**
 * Tech Spec: 반응형 메뉴 — 모바일에서 Sheet, 데스크톱에서 상단 내비.
 * 브레이크포인트(초안): 768px. 접근성: 터치 타겟(44px), 키보드 네비게이션.
 */
export function ResponsiveNav() {
  const { t } = useTranslation();
  const { userId, logout } = useAuth();
  const [mobile, setMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < BREAKPOINT : false
  );
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < BREAKPOINT);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const navLinks = (
    <>
      <Button asChild variant="outline" size="sm">
        <Link to="/" onClick={() => setSheetOpen(false)}>{t("nav.editor")}</Link>
      </Button>
      <Button asChild variant="outline" size="sm">
        <Link to="/history" onClick={() => setSheetOpen(false)}>{t("nav.history")}</Link>
      </Button>
      {!userId ? (
        <>
          <Button asChild variant="outline" size="sm">
            <Link to="/signup" onClick={() => setSheetOpen(false)}>{t("nav.signup")}</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/login" onClick={() => setSheetOpen(false)}>{t("nav.login")}</Link>
          </Button>
        </>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void logout();
            setSheetOpen(false);
          }}
        >
          {t("nav.logout")}
        </Button>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
      <nav
        className="mx-auto flex max-w-[1120px] items-center justify-between gap-3 px-4 py-3"
        aria-label={mobile ? "mobile-nav" : "desktop-nav"}
      >
        <div className="flex min-h-[44px] items-center gap-2">
          <Badge className="bg-primary text-primary-foreground hover:bg-primary/95">
            QR
          </Badge>
          <span className="text-base font-bold tracking-tight">Generator</span>
        </div>

        {mobile ? (
          <div className="flex min-h-[44px] items-center gap-2">
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" aria-label="메뉴 열기">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="flex w-[280px] flex-col gap-4">
                <SheetTitle className="sr-only">메뉴</SheetTitle>
                <div className="flex flex-col gap-2">
                  {navLinks}
                </div>
                <div className="mt-auto pt-4">
                  <LanguageSelector />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              {navLinks}
            </div>
            <div className="ml-auto">
              <LanguageSelector />
            </div>
          </>
        )}
      </nav>
    </header>
  );
}
