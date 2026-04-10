import React, { useState } from "react";
import { ACTIVITIES, CATEGORY_LABELS } from "../constants/activities";

const today = () => new Date().toISOString().split("T")[0];

export default function LogForm({ onSubmit }) {
  const [category, setCategory] = useState("transport");
  const [activityIdx, setActivityIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [date, setDate] = useState(today());

  const selected = ACTIVITIES[category][activityIdx];
  const estimate = +(selected.co2 * Math.max(0.1, Number(quantity) || 0)).toFixed(2);

  const handleSubmit = () => {
    onSubmit({
      activity: selected.name,
      category,
      co2: selected.co2,
      quantity: Math.max(0.1, Number(quantity)),
      date,
    });
    setQuantity(1);
  };

  return (
    <div className="card">
      <h2 className="card-title">Log an Activity</h2>

      <div className="form-group">
        <label className="form-label">Category</label>
        <select
          className="form-input"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setActivityIdx(0);
          }}
        >
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Activity</label>
        <select
          className="form-input"
          value={activityIdx}
          onChange={(e) => setActivityIdx(Number(e.target.value))}
        >
          {ACTIVITIES[category].map((a, i) => (
            <option key={i} value={i}>
              {a.name} — {a.co2} kg CO₂/unit
            </option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Quantity / Units</label>
          <input
            className="form-input"
            type="number"
            min="0.1"
            step="0.1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Date</label>
          <input
            className="form-input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      <div className="estimate-banner">
        Estimated emission: <strong>{estimate} kg CO₂</strong>
      </div>

      <button className="btn btn-primary btn-block" onClick={handleSubmit}>
        + Log Activity
      </button>
    </div>
  );
}