import { Outlet } from "react-router-dom";
import { SupabaseProvider } from "./providers/SupabaseProvider";
import { I18nProvider } from "./providers/I18nProvider";
import { ResponsiveNav } from "../components/Navigation/ResponsiveNav";

export default function App() {
  return (
    <I18nProvider>
      <SupabaseProvider>
        <div className="page-shell">
          <ResponsiveNav />
          <main className="main-container">
            <Outlet />
          </main>
        </div>
      </SupabaseProvider>
    </I18nProvider>
  );
}
