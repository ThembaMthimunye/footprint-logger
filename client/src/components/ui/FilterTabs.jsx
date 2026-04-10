import React from "react";
import { CATEGORY_COLORS } from "../../constants/colors";

const OPTIONS = ["all", "transport", "food", "energy"];

export default function FilterTabs({ active, onChange }) {
  return (
    <div className="filter-tabs">
      {OPTIONS.map((opt) => (
        <button
          key={opt}
          className={`filter-tab ${active === opt ? "active" : ""}`}
          style={
            active === opt
              ? { background: CATEGORY_COLORS[opt] || "#1a1a2e", color: "#fff" }
              : {}
          }
          onClick={() => onChange(opt)}
        >
          {opt === "all" ? "All" : opt}
        </button>
      ))}
    </div>
  );
}