import { useState, useCallback, useMemo } from "react";
import { CATEGORIES } from "../constants/activities";

/**
 * Manages activity logs in local state.
 * In production, swap the add / remove logic for API calls
 * (see services/api.js) and hydrate `logs` on mount.
 */
export function useLogs(initialLogs = []) {
  const [logs, setLogs] = useState(initialLogs);
  const [filterCategory, setFilterCategory] = useState("all");

  // ─── CRUD ───
  const addLog = useCallback((entry) => {
    const log = {
      ...entry,
      id: Date.now() + Math.random(),
      total: +(entry.co2 * entry.quantity).toFixed(3),
    };
    setLogs((prev) => [log, ...prev]);
    return log;
  }, []);

  const removeLog = useCallback((id) => {
    setLogs((prev) => prev.filter((l) => l.id !== id));
  }, []);

  // ─── Filtered view ───
  const filtered = useMemo(
    () =>
      filterCategory === "all"
        ? logs
        : logs.filter((l) => l.category === filterCategory),
    [logs, filterCategory]
  );

  // ─── Aggregations ───
  const totalCO2 = useMemo(
    () => logs.reduce((sum, l) => sum + l.total, 0),
    [logs]
  );

  const categoryTotals = useMemo(() => {
    const totals = {};
    CATEGORIES.forEach((c) => (totals[c] = 0));
    logs.forEach((l) => (totals[l.category] += l.total));
    return totals;
  }, [logs]);

  // ─── Daily map (for trend chart) ───
  const dailyTotals = useMemo(() => {
    const map = {};
    logs.forEach((l) => (map[l.date] = (map[l.date] || 0) + l.total));
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, co2]) => ({ date: date.slice(5), co2: +co2.toFixed(2) }));
  }, [logs]);

  return {
    logs,
    filtered,
    filterCategory,
    setFilterCategory,
    addLog,
    removeLog,
    totalCO2,
    categoryTotals,
    dailyTotals,
  };
}