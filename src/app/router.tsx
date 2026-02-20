import { createBrowserRouter, Navigate, Outlet, useLocation } from "react-router-dom";
import App from "./App";
import EditorPage from "../pages/EditorPage";
import HistoryPage from "../pages/HistoryPage";
import LoginPage from "../pages/Auth/LoginPage";
import SignupPage from "../pages/Auth/SignupPage";
import ResetPasswordPage from "../pages/Auth/ResetPasswordPage";
import AuthConfirmPage from "../pages/Auth/AuthConfirmPage";
import { useAuth } from "../features/auth/useAuth";
import { requireAuth } from "../features/auth/authGuards";

function ProtectedRoute() {
  const location = useLocation();
  const { userId, loading } = useAuth();
  if (loading) {
    return <p>Loading...</p>;
  }
  const guard = requireAuth(userId);
  if (!guard.ok) {
    return <Navigate to={`${guard.redirectTo}?returnTo=${encodeURIComponent(location.pathname)}`} replace />;
  }
  return <Outlet />;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <EditorPage /> },
      { path: "login", element: <LoginPage /> },
      { path: "signup", element: <SignupPage /> },
      { path: "reset-password", element: <ResetPasswordPage /> },
      { path: "auth/confirm", element: <AuthConfirmPage /> },
      {
        element: <ProtectedRoute />,
        children: [{ path: "history", element: <HistoryPage /> }],
      },
    ],
  },
]);
