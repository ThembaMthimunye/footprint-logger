import React from "react";

export default function Badge({ children, color }) {
  return (
    <span
      className="badge"
      style={{
        background: `${color}22`,
        color,
      }}
    >
      {children}
    </span>
  );
}