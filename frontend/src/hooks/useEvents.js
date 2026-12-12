import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { countByCategory, getCategories, getEvents } from "../services/eventService.js";

/** Loads events and owns the filter state. UI components only read from / call this hook. */
export function useEvents({ token, enabled = true } = {}) {
  const [all, setAll] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestSequence = useRef(0);
  const [filters, setFilters] = useState({
    category: "",
    text: "",
    name: "",
    venue: "",
    fromDate: "",
    toDate: "",
    minPrice: "",
    maxPrice: "",
  });

  const load = useCallback(async (searchFilters, requestId) => {
    setLoading(true);
    setError("");
    try {
      const events = enabled ? await getEvents({ token, filters: searchFilters }) : [];
      if (requestId !== requestSequence.current) return;
      setAll(events);
      setCategories(getCategories(events));
    } catch (requestError) {
      if (requestId === requestSequence.current) {
        setError(requestError.message || "Unable to load events.");
        setAll([]);
      }
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }, [enabled, token]);

  useEffect(() => {
    const requestId = ++requestSequence.current;
    if (!enabled) {
      setAll([]);
      setCategories([]);
      setError("");
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const timeout = window.setTimeout(() => load(filters, requestId), 250);
    return () => window.clearTimeout(timeout);
  }, [enabled, filters, load]);

  const reload = useCallback(
    () => load(filters, ++requestSequence.current),
    [filters, load],
  );
  const applyBooking = useCallback((eventId, tickets, remainingSeats) => {
    setAll((current) => current.map((event) => {
      if (String(event.id) !== String(eventId)) return event;
      const seatsAvailable = Number.isInteger(remainingSeats)
        ? Math.max(0, remainingSeats)
        : Math.max(0, event.seatsAvailable - tickets);
      return {
        ...event,
        seatsAvailable,
        status: event.status === "started" ? "started" : seatsAvailable === 0 ? "sold_out" : "available",
      };
    }));
  }, []);
  const events = all;
  const counts = useMemo(() => countByCategory(all), [all]);
  return {
    events,
    categories,
    counts,
    error,
    reload,
    applyBooking,
    loading,
    category: filters.category,
    setCategory: (category) => setFilters((f) => ({ ...f, category })),
    setText: (text) => setFilters((f) => ({ ...f, text })),
    setName: (name) => setFilters((f) => ({ ...f, name })),
    setVenue: (venue) => setFilters((f) => ({ ...f, venue })),
    filters,
    setDateRange: (fromDate, toDate) => setFilters((f) => ({ ...f, fromDate, toDate })),
    setPriceRange: (minPrice, maxPrice) => setFilters((f) => ({ ...f, minPrice, maxPrice })),
  };
}
