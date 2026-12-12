import { useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import AuthPage from "./pages/AuthPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import LandingPage from "./pages/LandingPage.jsx";

const AUTH_SESSION_KEY = "eventhub-auth-session";

function readAuthSession() {
  const storedSession = sessionStorage.getItem(AUTH_SESSION_KEY);
  if (!storedSession) return null;

  try {
    const session = JSON.parse(storedSession);
    const role = typeof session?.role === "string" ? session.role.toLowerCase() : "";
    if (session?.id == null || !session.token || !["user", "admin"].includes(role)) {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
      return null;
    }
    return { ...session, role };
  } catch {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(readAuthSession);
  const navigate = useNavigate();

  function signIn({ user: account, token }) {
    const role = typeof account?.role === "string" ? account.role.toLowerCase() : "";
    if (account?.id == null || !token || !["user", "admin"].includes(role)) {
      throw new Error("The login response is missing a valid account, role, or token.");
    }
    const session = { ...account, role, token };
    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    setUser(session);
  }

  function signOut() {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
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
