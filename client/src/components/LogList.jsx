import React from "react";
import LogItem from "./LogItem";
import FilterTabs from "./ui/FilterTabs";

export default function LogList({
  logs,
  filterCategory,
  onFilterChange,
  onDelete,
  limit = 15,
}) {
  return (
    <div className="card">
      <div className="card-header-row">
        <h3 className="card-subtitle">Recent Activity</h3>
        <FilterTabs active={filterCategory} onChange={onFilterChange} />
      </div>

      {logs.length === 0 ? (
        <p className="empty-text">
          No activities logged yet. Head to the Log tab to add your first entry.
        </p>
      ) : (
        <div className="log-list">
          {logs.slice(0, limit).map((log) => (
            <LogItem key={log.id} log={log} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}