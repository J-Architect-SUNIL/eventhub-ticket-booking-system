import { useCallback, useEffect, useMemo, useState } from "react";
import { countByCategory, filterEvents, getUpcomingEvents } from "../services/eventService.js";

/** Loads upcoming events and owns the filter state. UI components only read from / call this hook. */
export function useEvents() {
  const [all, setAll] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ category: "", text: "" });

  const load = useCallback(async () => {
    setStatus("loading"); setError("");
    try { setAll(await getUpcomingEvents()); setStatus("ready"); }
    catch (e) { setError(e.message); setStatus("error"); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const events = useMemo(() => filterEvents(all, filters), [all, filters]);
  const counts = useMemo(() => countByCategory(all), [all]);
  return {
    events, counts, error, reload: load, loading: status === "loading",
    category: filters.category,
    setCategory: (category) => setFilters((f) => ({ ...f, category })),
    setText: (text) => setFilters((f) => ({ ...f, text })),
  };
}
