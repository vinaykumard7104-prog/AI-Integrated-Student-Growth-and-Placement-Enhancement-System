// src/components/common/AnimatedSidebar.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiHome,
  FiBookOpen,
  FiFileText,
  FiBarChart2,
  FiUser,
  FiBriefcase,
  FiLogOut,
  FiMessageSquare,
  FiUsers,
  FiCalendar,
} from "react-icons/fi";
import { useAuth } from "../../auth/AuthProvider";

/*
  AnimatedSidebar (ROLE AWARE)
  - Student → /dashboard/student/*
  - Recruiter → /dashboard/recruiter/*
  - Same animations + theme
*/

const sidebarVariants = {
  hidden: { x: -8, opacity: 0 },
  show: {
    x: 0,
    opacity: 1,
    transition: { staggerChildren: 0.04, when: "beforeChildren" },
  },
};

const itemVariants = {
  hidden: { x: -6, opacity: 0 },
  show: {
    x: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 420, damping: 30 },
  },
};

export default function AnimatedSidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const role = user.role || "student";

  /* ===============================
     BASE DASHBOARD PATH
     =============================== */
  const basePath =
    role === "recruiter"
      ? "/dashboard/recruiter"
      : "/dashboard/student";

  /* ===============================
     NAV ITEMS (ROLE BASED)
     =============================== */
  const navItems =
    role === "recruiter"
      ? [
          { to: basePath, label: "Overview", icon: <FiHome /> },
          { to: `${basePath}/jobs`, label: "Jobs", icon: <FiBriefcase /> },
          { to: `${basePath}/candidates`, label: "Candidates", icon: <FiUsers /> },
          { to: `${basePath}/interviews`, label: "Interviews", icon: <FiCalendar /> },
          { to: `${basePath}/analytics`, label: "Analytics", icon: <FiBarChart2 /> },
        ]
      : [
          { to: basePath, label: "Home", icon: <FiHome /> },
          { to: `${basePath}/aptitude`, label: "Aptitude", icon: <FiBookOpen /> },
          { to: `${basePath}/resume`, label: "Resume", icon: <FiFileText /> },
          { to: `${basePath}/analytics`, label: "Analytics", icon: <FiBarChart2 /> },
          { to: `${basePath}/assignments`, label: "Assignments", icon: <FiUser /> },
          { to: `${basePath}/jobs`, label: "Jobs", icon: <FiBriefcase /> },
          { to: `${basePath}/coach/mentor`, label: "AI ChatBot", icon: <FiMessageSquare /> },
          { to: `${basePath}/profile`, label: "Profile", icon: <FiUser /> },
        ];

  /* ===============================
     ACTIVE LINK CHECK
     =============================== */
  const isActive = (path) =>
    location.pathname === path ||
    location.pathname.startsWith(path + "/");

  return (
    <motion.aside
      className="app-sidebar"
      initial="hidden"
      animate="show"
      variants={sidebarVariants}
      style={{
        width: 230,
        display: "flex",
        flexDirection: "column",
        padding: 18,
        gap: 14,
        background: "var(--panel)",
        borderRight: "1px solid var(--border)",
        minHeight: "100vh",
      }}
    >
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ fontWeight: 800, color: "var(--accent)", fontSize: 18 }}>
          StratoGen
        </div>
        <div style={{ fontSize: 13, color: "var(--muted)" }}>
          {role === "recruiter" ? "Recruiter" : "Student"} Portal
        </div>
      </div>

      {/* User Info */}
      <Link
        to={`${basePath}/profile`}
        style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          marginTop: 8,
          textDecoration: "none",
          color: "inherit",
        }}
      >
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 10,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.02))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
          }}
        >
          {user.email?.[0]?.toUpperCase() || "U"}
        </div>

        <div style={{ fontSize: 13 }}>
          <div style={{ fontWeight: 700 }}>{user.email}</div>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>
            Role: {role}
          </div>
        </div>
      </Link>

      {/* Navigation */}
      <nav
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 6,
          marginTop: 12,
        }}
      >
        {navItems.map((item) => {
          const active = isActive(item.to);
          return (
            <motion.div key={item.to} variants={itemVariants}>
              <Link
                to={item.to}
                className={`sidebar-link ${active ? "active" : ""}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 12px",
                  borderRadius: 8,
                  color: active ? "#fff" : "var(--fg)",
                  textDecoration: "none",
                  background: active
                    ? "linear-gradient(90deg,var(--accent), #8e58ff)"
                    : "transparent",
                  boxShadow: active
                    ? "0 6px 18px rgba(0,0,0,0.28)"
                    : "none",
                }}
              >
                <span style={{ fontSize: 18 }}>{item.icon}</span>
                <span style={{ fontSize: 14 }}>{item.label}</span>
              </Link>
            </motion.div>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ marginTop: "auto" }}>
        <button
          onClick={() => {
            logout();
            window.location.href = "/login";
          }}
          style={{
            width: "100%",
            padding: 10,
            borderRadius: 8,
            background: "transparent",
            border: "1px solid var(--border)",
            color: "var(--fg)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 10,
            justifyContent: "center",
          }}
        >
          <FiLogOut />
          Logout
        </button>

        <div
          style={{
            fontSize: 12,
            color: "var(--muted)",
            textAlign: "center",
            marginTop: 10,
          }}
        >
          v1.0 • {new Date().getFullYear()}
        </div>
      </div>
    </motion.aside>
  );
}
