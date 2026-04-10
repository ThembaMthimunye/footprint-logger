import React from "react";

export default function StatCard({ icon, label, value, unit, color }) {
  return (
    <div className="stat-card">
      <div className="stat-label">
        <span>{icon}</span> {label}
      </div>
      <div className="stat-value" style={{ color: color || "inherit" }}>
        {value}
        {unit && <span className="stat-unit">{unit}</span>}
      </div>
    </div>
  );
}