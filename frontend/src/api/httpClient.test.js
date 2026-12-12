import { afterEach, expect, test, vi } from "vitest";
import { http } from "./httpClient.js";
import { clearAuthSession, saveAuthSession } from "../utils/authSession.js";

afterEach(() => {
  clearAuthSession();
  vi.restoreAllMocks();
});

test("sends the stored JWT as a Bearer token on API requests", async () => {
  saveAuthSession({ id: 1, role: "user", token: "backend-jwt-token" });
  const response = { ok: true, status: 200, json: vi.fn().mockResolvedValue({ success: true }) };
  const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(response);

  await http("/api/events/search?name=music");

  expect(fetchSpy).toHaveBeenCalledWith("/api/events/search?name=music", expect.objectContaining({
    headers: expect.objectContaining({ Authorization: "Bearer backend-jwt-token" }),
  }));
});

test("does not send a stored JWT to public login and registration endpoints", async () => {
  saveAuthSession({ id: 1, role: "user", token: "backend-jwt-token" });
  const response = { ok: true, status: 200, json: vi.fn().mockResolvedValue({ token: "new-token" }) };
  const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(response);

  await http("/api/auth/login", { method: "POST" });

  expect(fetchSpy.mock.calls[0][1].headers.Authorization).toBeUndefined();
});

test("clears an invalid or expired JWT after an authenticated API returns 401", async () => {
  saveAuthSession({ id: 1, role: "admin", token: "expired-jwt-token" });
  const response = { ok: false, status: 401, json: vi.fn().mockResolvedValue({ message: "Unauthorized" }) };
  vi.spyOn(globalThis, "fetch").mockResolvedValue(response);
  const expiredSession = vi.fn();
  window.addEventListener("eventhub:auth-session-expired", expiredSession);

  await expect(http("/api/events/search")).rejects.toThrow(/session expired/i);

  expect(sessionStorage.getItem("eventhub-auth-session")).toBeNull();
  expect(expiredSession).toHaveBeenCalledOnce();
  window.removeEventListener("eventhub:auth-session-expired", expiredSession);
});

test("reports a missing backend route with its method and path", async () => {
  const response = { ok: false, status: 404, json: vi.fn().mockResolvedValue({}) };
  vi.spyOn(globalThis, "fetch").mockResolvedValue(response);

  await expect(http("/api/admin/dashboard")).rejects.toThrow(
    "The backend does not expose GET /api/admin/dashboard."
  );
});
