import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiHome,
  FiBriefcase,
  FiUsers,
  FiCalendar,
  FiBarChart2,
} from "react-icons/fi";

/*
  RecruiterSidebar
  - Visual quality matches Student Sidebar
  - Same routes (NO BREAKING CHANGES)
  - ATS-style professional look
*/

const links = [
  { label: "Overview", to: "/dashboard/recruiter", icon: <FiHome /> },
  { label: "Jobs", to: "/dashboard/recruiter/jobs", icon: <FiBriefcase /> },
  { label: "Candidates", to: "/dashboard/recruiter/candidates", icon: <FiUsers /> },
  { label: "Interviews", to: "/dashboard/recruiter/interviews", icon: <FiCalendar /> },
  { label: "Analytics", to: "/dashboard/recruiter/analytics", icon: <FiBarChart2 /> },
];

const sidebarVariants = {
  hidden: { x: -40, opacity: 0 },
  show: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.4,
      staggerChildren: 0.05,
      when: "beforeChildren",
    },
  },
};

const itemVariants = {
  hidden: { x: -10, opacity: 0 },
  show: {
    x: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 380, damping: 26 },
  },
};

export default function RecruiterSidebar() {
  return (
    <motion.aside
      variants={sidebarVariants}
      initial="hidden"
      animate="show"
      style={{
        width: 240,
        background: "var(--panel)",
        borderRight: "1px solid var(--border)",
        padding: "20px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: 8 }}>
        <div
          style={{
            fontSize: 18,
            fontWeight: 800,
            color: "var(--accent)",
          }}
        >
          Recruiter Panel
        </div>
        <div style={{ fontSize: 12, color: "var(--muted)" }}>
          Hiring Management
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {links.map((l) => (
          <motion.div key={l.to} variants={itemVariants}>
            <NavLink
              to={l.to}
              end={l.to === "/dashboard/recruiter"}
              style={({ isActive }) => ({
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "11px 14px",
                borderRadius: 10,
                textDecoration: "none",
                fontSize: 14,
                fontWeight: 500,
                color: isActive ? "#fff" : "var(--fg)",
                background: isActive
                  ? "linear-gradient(90deg, var(--accent), #8e58ff)"
                  : "transparent",
                boxShadow: isActive
                  ? "0 8px 22px rgba(0,0,0,0.25)"
                  : "none",
                transition:
                  "background 160ms ease, color 160ms ease, transform 160ms ease",
              })}
            >
              <span style={{ fontSize: 18, display: "flex" }}>
                {l.icon}
              </span>
              <span>{l.label}</span>
            </NavLink>
          </motion.div>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ marginTop: "auto", fontSize: 12, color: "var(--muted)" }}>
        ATS v1.0 • {new Date().getFullYear()}
      </div>
    </motion.aside>
  );
}
