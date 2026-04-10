import { useMemo } from "react";
import { DEFAULT_WEEKLY_GOALS } from "../constants/activities";
import { TIPS } from "../constants/tips";

/**
 * Derives insights, goal progress, and streak
 * from raw logs and category totals.
 */
function getWeekKey(dateStr) {
  const d = new Date(dateStr);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff)).toISOString().split("T")[0];
}

export function useInsights(logs, categoryTotals, totalCO2) {
  const weeklyGoals = DEFAULT_WEEKLY_GOALS;

  // Current-week logs
  const thisWeekLogs = useMemo(() => {
    const wk = getWeekKey(new Date().toISOString());
    return logs.filter((l) => getWeekKey(l.date) === wk);
  }, [logs]);

  // Current-week category totals
  const weekCategoryTotals = useMemo(() => {
    const t = { transport: 0, food: 0, energy: 0 };
    thisWeekLogs.forEach((l) => (t[l.category] += l.total));
    return t;
  }, [thisWeekLogs]);

  const weekTotal = useMemo(
    () => thisWeekLogs.reduce((s, l) => s + l.total, 0),
    [thisWeekLogs]
  );

  // Highest-emission category
  const highestCategory = useMemo(() => {
    const sorted = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
    return sorted[0] && sorted[0][1] > 0
      ? { name: sorted[0][0], amount: sorted[0][1] }
      : null;
  }, [categoryTotals]);

  // Personalised tips based on highest category
  const personalTips = useMemo(
    () => (highestCategory ? TIPS[highestCategory.name] : []),
    [highestCategory]
  );

  // Under-goal streak (consecutive days ≤ daily target)
  const streak = useMemo(() => {
    const dailyGoal =
      (weeklyGoals.transport + weeklyGoals.food + weeklyGoals.energy) / 7;
    const dayMap = {};
    logs.forEach((l) => (dayMap[l.date] = (dayMap[l.date] || 0) + l.total));

    let count = 0;
    const d = new Date();
    for (let i = 0; i < 60; i++) {
      const key = d.toISOString().split("T")[0];
      if (dayMap[key] !== undefined && dayMap[key] <= dailyGoal) count++;
      else if (dayMap[key] !== undefined) break;
      else break;
      d.setDate(d.getDate() - 1);
    }
    return count;
  }, [logs, weeklyGoals]);

  // Goal status per category
  const goalProgress = useMemo(
    () =>
      Object.entries(weeklyGoals).map(([cat, goal]) => {
        const used = weekCategoryTotals[cat] || 0;
        return {
          category: cat,
          used: +used.toFixed(1),
          goal,
          percent: Math.min(100, (used / goal) * 100),
          over: used > goal,
        };
      }),
    [weekCategoryTotals, weeklyGoals]
  );

  const isOnTrack = weekTotal <= Object.values(weeklyGoals).reduce((a, b) => a + b, 0);

  return {
    weekTotal,
    weekCategoryTotals,
    highestCategory,
    personalTips,
    streak,
    goalProgress,
    isOnTrack,
  };
}