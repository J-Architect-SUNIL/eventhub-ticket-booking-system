import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import AuthPage from "./pages/AuthPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import {
  AUTH_SESSION_EXPIRED_EVENT,
  clearAuthSession,
  readAuthSession,
  saveAuthSession,
} from "./utils/authSession.js";

export default function App() {
  const [user, setUser] = useState(readAuthSession);
  const navigate = useNavigate();

  useEffect(() => {
    function handleExpiredSession() {
      setUser(null);
      navigate("/login", {
        replace: true,
        state: { authMessage: "Your session has expired. Please sign in again." },
      });
    }
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleExpiredSession);
    return () => window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleExpiredSession);
  }, [navigate]);

  function signIn({ user: account, token }) {
    const role = typeof account?.role === "string" ? account.role.toLowerCase() : "";
    if (account?.id == null || !token || !["user", "admin"].includes(role)) {
      throw new Error("The login response is missing a valid account, role, or token.");
    }
    const session = { ...account, role, token };
    saveAuthSession(session);
    setUser(session);
  }

  function signOut() {
    clearAuthSession();
    setUser(null);
    navigate("/login");
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage user={user} />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="login" onLogin={signIn} />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="register" />} />
      <Route path="/dashboard" element={<DashboardPage user={user} onSignOut={signOut} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
