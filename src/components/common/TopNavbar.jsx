// src/components/common/TopNavbar.jsx
import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";

export default function TopNavbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const loc = useLocation();
  const nav = useNavigate();

  const moduleName = (() => {
    const p = loc.pathname.replace(/^\//, "") || "analytics";
    return p.split("/")[0].replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  })();

  return (
    <header style={header}>
      <div style={left}>
        <div style={{ fontWeight: 700, color: "#fff" }}>AI Student Productivity · Placement</div>
        <nav style={{ marginLeft: 18 }}>
          <Link to="/analytics" style={link}>Analytics</Link>
          <Link to="/aptitude" style={link}>Aptitude</Link>
          <Link to="/resume" style={link}>Resume Builder</Link>
        </nav>
      </div>

      <div style={right}>
        <div style={{ color: "rgba(255,255,255,0.95)", marginRight: 16 }}>
          Module: <strong>{moduleName}</strong>
        </div>

        {!isAuthenticated ? (
          <>
            <button onClick={() => nav("/login")} style={btnSecondary}>Login</button>
            <button onClick={() => nav("/signup")} style={{ ...btnPrimary, marginLeft: 8 }}>Sign up</button>
          </>
        ) : (
          <div style={profileBox}>
            <div style={{ textAlign: "right", marginRight: 8 }}>
              <div style={{ fontSize: 12, color: "#eee" }}>Signed in as</div>
              <div style={{ fontWeight: 700, color: "#fff" }}>{user.name}</div>
              <div style={{ fontSize: 12, color: "#ddd" }}>{user.email}</div>
            </div>
            <button onClick={() => { logout(); nav("/analytics"); }} style={btnLogout}>Logout</button>
          </div>
        )}
      </div>
    </header>
  );
}

const header = {
  display: "flex", justifyContent: "space-between", alignItems: "center",
  padding: "12px 20px", background: "linear-gradient(90deg,#5b2fe6,#7a4cf3)",
  color: "#fff", boxShadow: "0 2px 6px rgba(0,0,0,0.12)", position: "sticky", top: 0, zIndex: 1000
};
const left = { display: "flex", alignItems: "center" };
const right = { display: "flex", alignItems: "center" };
const link = { color: "rgba(255,255,255,0.95)", marginRight: 12, textDecoration: "none" };
const btnPrimary = { background: "#fff", color: "#5b2fe6", padding: "8px 12px", borderRadius: 8, border: "none", cursor: "pointer" };
const btnSecondary = { background: "transparent", border: "1px solid rgba(255,255,255,0.25)", color: "#fff", padding: "8px 12px", borderRadius: 8, cursor: "pointer" };
const profileBox = { display: "flex", alignItems: "center", gap: 8, padding: 6, borderRadius: 8, background: "rgba(255,255,255,0.03)" };
const btnLogout = { background: "transparent", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", padding: "6px 8px", borderRadius: 6, cursor: "pointer" };
