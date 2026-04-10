import React from "react";
import { useAuth } from "../../context/AuthContext";

const PAGES = ["dashboard", "log", "insights"];

export default function NavBar({ activePage, onNavigate }) {
  const { user, logout } = useAuth();

  return (
    <header className="app-header">
      <div className="header-top">
        <div>
          <div className="brand">🌍 Footprint Logger</div>
          <div className="welcome">Welcome, {user?.name}</div>
        </div>
        <button className="btn-outline btn-sm" onClick={logout}>
          Log out
        </button>
      </div>

      <nav className="nav-tabs">
        {PAGES.map((p) => (
          <button
            key={p}
            className={`nav-tab ${activePage === p ? "active" : ""}`}
            onClick={() => onNavigate(p)}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </nav>
    </header>
  );
}