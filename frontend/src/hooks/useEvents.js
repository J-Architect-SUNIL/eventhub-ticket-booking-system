import { useCallback, useEffect, useMemo, useState } from "react";
import { countByCategory, filterEvents, getCategories, getEvents } from "../services/eventService.js";

/** Loads upcoming events and owns the filter state. UI components only read from / call this hook. */
export function useEvents() {
  const [all, setAll] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    category: "",
    text: "",
    fromDate: "",
    toDate: "",
    minPrice: "",
    maxPrice: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [events, categoryList] = await Promise.all([getEvents(), getCategories()]);
      setAll(events);
      setCategories(categoryList);
    } catch (requestError) {
      setError(requestError.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const events = useMemo(() => filterEvents(all, filters), [all, filters]);
  const counts = useMemo(() => countByCategory(all), [all]);
  return {
    events,
    categories,
    counts,
    error,
    reload: load,
    loading,
    category: filters.category,
    setCategory: (category) => setFilters((f) => ({ ...f, category })),
    setText: (text) => setFilters((f) => ({ ...f, text })),
    filters,
    setDateRange: (fromDate, toDate) => setFilters((f) => ({ ...f, fromDate, toDate })),
    setPriceRange: (minPrice, maxPrice) => setFilters((f) => ({ ...f, minPrice, maxPrice })),
  };
}
