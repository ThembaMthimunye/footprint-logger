
import React from "react";
import ProgressBar from "./ui/ProgressBar";

export default function GoalProgress({ goalProgress, isOnTrack }) {
  return (
    <div className="card">
      <h2 className="card-title">Weekly Goal Progress</h2>

      <div className="progress-list">
        {goalProgress.map((g) => (
          <ProgressBar key={g.category} {...g} />
        ))}
      </div>

      <div className={`status-banner ${isOnTrack ? "success" : "danger"}`}>
        {isOnTrack
          ? "✅ On track this week!"
          : "⚠️ Exceeding weekly goal — check the tips below"}
      </div>
    </div>
  );
}