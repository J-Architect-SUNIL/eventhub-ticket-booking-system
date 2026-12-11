/** Thin fetch wrapper. Set VITE_API_URL (e.g. http://localhost:4000) to talk to the real backend. */
export const API_URL = import.meta.env.VITE_API_URL;

export async function http(path, { token, ...options } = {}) {
  const res = await fetch(`${API_URL.replace(/\/$/, "")}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Request failed (${res.status})`);
  }
  if (res.status === 204) return null;
  return res.json();
}
