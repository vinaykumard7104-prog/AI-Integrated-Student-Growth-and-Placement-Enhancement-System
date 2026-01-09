import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import RecruiterSidebar from "./RecruiterSidebar";
import Overview from "./overview/Overview";
import JobManagement from "./jobs/JobManagement";
import Candidates from "./candidates/Candidates";
import Interviews from "./interviews/Interviews";
import Analytics from "./analytics/Analytics";

/*
  RecruiterDashboard
  - Same complexity & animation level as Student Dashboard
  - Sidebar driven navigation
  - Smooth transitions between modules
  - Backend-connected modules (already done by you)
*/

export default function RecruiterDashboard() {
  const [active, setActive] = useState("overview");

  const render = () => {
    switch (active) {
      case "jobs":
        return <JobManagement />;
      case "candidates":
        return <Candidates />;
      case "interviews":
        return <Interviews />;
      case "analytics":
        return <Analytics />;
      default:
        return <Overview />;
    }
  };

  return (
    <div
      className="recruiter-dashboard"
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "var(--bg)",
      }}
    >
      {/* LEFT SIDEBAR */}
      <RecruiterSidebar active={active} setActive={setActive} />

      {/* MAIN CONTENT */}
      <div
        style={{
          flex: 1,
          padding: "28px 32px",
          overflowY: "auto",
        }}
      >
        {/* PAGE HEADER */}
        <div style={{ marginBottom: 22 }}>
          <h1
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: "var(--fg)",
              marginBottom: 4,
            }}
          >
            Recruiter Dashboard
          </h1>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>
            Manage jobs, candidates, interviews & hiring analytics
          </p>
        </div>

        {/* MODULE CONTENT WITH ANIMATION */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            style={{
              background: "var(--panel)",
              borderRadius: 14,
              padding: 22,
              border: "1px solid var(--border)",
              minHeight: "calc(100vh - 180px)",
            }}
          >
            {render()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
