import { API_URL, http } from "./httpClient.js";
import { MOCK_ACCOUNTS, MOCK_USER_DASHBOARDS } from "./mockData.js";

const mockRequest = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 200));
const registeredAccounts = [];

export const authApi = {
  fetchDemoAccounts: () => API_URL
    ? Promise.resolve([])
    : mockRequest(MOCK_ACCOUNTS.map(({ email, password, user }) => ({ email, password, role: user.role }))),

  login: ({ email, password }) => {
    if (API_URL) {
      return http("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    }

    const account = [...MOCK_ACCOUNTS, ...registeredAccounts]
      .find((item) => item.email === email && item.password === password);
    if (!account) return mockRequest(null).then(() => { throw new Error("Email or password is incorrect."); });
    return mockRequest({ user: { ...account.user }, token: `mock-token-${account.user.id}` });
  },

  register: (details) => {
    if (API_URL) {
      return http("/api/auth/register", { method: "POST", body: JSON.stringify(details) });
    }

    const email = details.email.trim().toLowerCase();
    if ([...MOCK_ACCOUNTS, ...registeredAccounts].some((account) => account.email === email)) {
      return mockRequest(null).then(() => { throw new Error("An account with this email already exists."); });
    }
    const user = {
      id: `mock-user-${Date.now()}`,
      role: "user",
      name: details.name.trim(),
      email,
    };
    registeredAccounts.push({ email, password: details.password, user });
    MOCK_USER_DASHBOARDS[user.id] = { bookingRecords: [], savedEventIds: [], eventsAttended: 0 };
    return mockRequest({ user, token: `mock-token-${user.id}` });
  },
};
