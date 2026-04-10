import React from "react";
import { CATEGORY_COLORS } from "../../constants/colors";

export default function ProgressBar({ category, used, goal, percent, over }) {
  const color = over ? "#ef4444" : CATEGORY_COLORS[category];

  return (
    <div className="progress-row">
      <div className="progress-header">
        <span className="progress-label">{category}</span>
        <span className="progress-value" style={{ color }}>
          {used} / {goal} kg
        </span>
      </div>
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${percent}%`, background: color }}
        />
      </div>
    </div>
  );
}