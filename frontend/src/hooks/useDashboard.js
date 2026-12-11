import { useCallback, useEffect, useState } from "react";
import { getAdminDashboard, getUserDashboard } from "../services/dashboardService.js";

export function useDashboard(user) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      if (!user.id) throw new Error("Your account ID is missing. Please sign in again.");
      const fetchDashboard = user.role === "admin" ? getAdminDashboard : getUserDashboard;
      setDashboard(await fetchDashboard({ token: user.token, userId: user.id }));
    } catch (requestError) {
      setError(requestError.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    setDashboard(null);
    if (user) load();
    else {
      setLoading(false);
      setError("");
    }
  }, [user, load]);

  return { dashboard, loading, error, reload: load };
}
