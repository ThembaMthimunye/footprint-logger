import React, { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import NavBar from "./components/ui/NavBar";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import LogPage from "./pages/LogPage";
import InsightsPage from "./pages/InsightsPage";

function Main() {
  const { user } = useAuth();
  const [page, setPage] = useState("dashboard");

  if (!user) return <AuthPage />;

  return (
    <div className="app-container">
      <NavBar activePage={page} onNavigate={setPage} />
      {page === "dashboard" && <DashboardPage />}
      {page === "log" && <LogPage />}
      {page === "insights" && <InsightsPage />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Main />
    </AuthProvider>
  );
}