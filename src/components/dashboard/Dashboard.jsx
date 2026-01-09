// src/components/dashboard/Dashboard.jsx
import React, { useEffect } from "react";
import AnimatedCards from "./AnimatedCards";
import { motion } from "framer-motion";
import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";

export default function Dashboard() {
  const { user, logout } = useAuth();

  // Add class to hide top nav inside dashboard
  useEffect(() => {
    document.body.classList.add("in-dashboard");
    return () => document.body.classList.remove("in-dashboard");
  }, []);

  return (
    <div className="app-shell">

      {/* SIDEBAR */}
      <aside className="app-sidebar" aria-label="Sidebar">
        <div className="brand">My App</div>
        <div className="role">{user?.email}</div>
        <div className="role">Role: {user?.role}</div>

        <nav aria-label="Main navigation" style={{ marginTop: 18 }}>
          <Link to="/dashboard">Home</Link>
          <Link to="/dashboard/aptitude">Aptitude</Link>
          <Link to="/dashboard/resume">Resume</Link>
          <Link to="/dashboard/analytics">Analytics</Link>
          <Link to="/dashboard/assignments">Assignments</Link>
          <Link to="/dashboard/coach/mentor">Mentor Chat</Link>
        </nav>

        <div style={{ marginTop: 26 }}>
          <button
            onClick={() => {
              logout();
              window.location.href = "/login";
            }}
            style={{ padding: "10px 14px", borderRadius: 8 }}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main
        className="app-main"
        style={{
          backgroundImage: `url(${process.env.PUBLIC_URL}/assets/bg-dashboard.jpg)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
          padding: "24px",
          minHeight: "100vh",
        }}
      >
        {/* HERO SECTION */}
        <section className="hero" aria-label="Dashboard hero">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ flex: 1 }}
          >
            <h2 className="title">Assignments</h2>
            <p className="subtitle">
              Create, submit and track assignments — practice and improve every
              day.
            </p>
          </motion.div>

          <div style={{ minWidth: 180, textAlign: "right" }}>
            <div className="kpi" style={{ justifyContent: "flex-end" }}>
              <div>
                <div className="num">3</div>
                <div className="label">Pending</div>
              </div>
              <div>
                <div className="num">12</div>
                <div className="label">Completed</div>
              </div>
            </div>

            <div style={{ marginTop: 10 }}>
              <motion.button
                style={{
                  padding: "8px 12px",
                  borderRadius: 8,
                  background: "var(--accent)",
                  color: "#fff",
                  border: "none",
                }}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                Create Assignment
              </motion.button>
            </div>
          </div>
        </section>

        {/* ANIMATED CARDS */}
        <AnimatedCards />

        {/* NESTED ROUTES RENDER HERE */}
        <div style={{ marginTop: 24 }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
