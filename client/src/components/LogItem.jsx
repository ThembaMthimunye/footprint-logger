import React from "react";
import Badge from "./ui/Badge";
import { CATEGORY_COLORS } from "../constants/colors";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function LogItem({ log, onDelete }) {
  return (
    <div className="log-item">
      <div className="log-item-info">
        <div className="log-item-name">{log.activity}</div>
        <div className="log-item-meta">
          {formatDate(log.date)} · qty: {log.quantity}
        </div>
      </div>
      <div className="log-item-right">
        <Badge color={CATEGORY_COLORS[log.category]}>{log.category}</Badge>
        <span className="log-item-total">{log.total.toFixed(2)} kg</span>
        <button className="btn-delete" onClick={() => onDelete(log.id)}>
          ×
        </button>
      </div>
    </div>
  );
}