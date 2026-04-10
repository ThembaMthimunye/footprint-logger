import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { COMMUNITY_AVG } from "../../constants/activities";

export default function ComparisonBarChart({ categoryTotals }) {
  const data = Object.entries(categoryTotals).map(([cat, val]) => ({
    category: cat,
    you: +val.toFixed(2),
    community: COMMUNITY_AVG[cat] || 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data}>
        <XAxis dataKey="category" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Bar dataKey="you" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        <Bar dataKey="community" fill="#d1d5db" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}