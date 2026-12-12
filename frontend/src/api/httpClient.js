import {
  getStoredAuthToken,
  clearAuthSession,
  AUTH_SESSION_EXPIRED_EVENT
} from "../utils/authSession.js";

const useLocalDevelopmentApi =
  import.meta.env.DEV && import.meta.env.MODE !== "test";

export const API_URL =
  import.meta.env.VITE_API_URL ||
  (useLocalDevelopmentApi ? "http://localhost:8080" : "");

export async function http(path, { token, ...options } = {}) {

  const isAuthRequest = path.startsWith("/api/auth/");

  const authToken = isAuthRequest
    ? null
    : token || getStoredAuthToken();

  const res = await fetch(`${API_URL.replace(/\/$/, "")}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(authToken && {
        Authorization: `Bearer ${authToken}`
      }),
      ...options.headers,
    },
  });

  // Handle expired or invalid authentication
  if (res.status === 401 && !isAuthRequest) {

    clearAuthSession();

    window.dispatchEvent(
      new Event(AUTH_SESSION_EXPIRED_EVENT)
    );

    throw new Error("Session expired. Please log in again.");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    if (res.status === 404 && !body.message) {
      throw new Error(`The backend does not expose ${options.method || "GET"} ${path}.`);
    }
    throw new Error(body.message || `Request failed (${res.status})`);
  }

  if (res.status === 204) return null;

  return res.json();
}