export const AUTH_SESSION_KEY = "eventhub-auth-session";
export const AUTH_SESSION_EXPIRED_EVENT = "eventhub:auth-session-expired";

export function readAuthSession() {
  if (typeof window === "undefined") return null;
  const storage = window.sessionStorage;
  const storedSession = storage.getItem(AUTH_SESSION_KEY);
  if (!storedSession) return null;

  try {
    const session = JSON.parse(storedSession);
    const role = typeof session?.role === "string" ? session.role.toLowerCase() : "";
    if (session?.id == null || !session.token || !["user", "admin"].includes(role)) {
      storage.removeItem(AUTH_SESSION_KEY);
      return null;
    }
    return { ...session, role };
  } catch {
    storage.removeItem(AUTH_SESSION_KEY);
    return null;
  }
}

export function getStoredAuthToken() {
  return readAuthSession()?.token;
}

export function saveAuthSession(session) {
  if (typeof window === "undefined") throw new Error("Browser session storage is unavailable.");
  window.sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
}

export function clearAuthSession() {
  if (typeof window !== "undefined") window.sessionStorage.removeItem(AUTH_SESSION_KEY);
}
