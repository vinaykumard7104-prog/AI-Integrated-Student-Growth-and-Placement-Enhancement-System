// src/components/dashboard/DashboardShell.jsx
import React from "react";
import { Outlet, Link } from "react-router-dom";
import AnimatedSidebar from "../common/AnimatedSidebar";

export default function DashboardShell() {
  return (
    <div
      className="app-shell"
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "var(--bg)",           // <--- FIX: force dark background
      }}
    >
      <AnimatedSidebar />

      <main
        className="app-main"
        style={{
          flex: 1,
          padding: 24,
          background: "var(--bg)",         // <--- FIX: override white wrapper
          color: "var(--fg)",
        }}
      >
        <Outlet />
      </main>
    </div>
  );
}
