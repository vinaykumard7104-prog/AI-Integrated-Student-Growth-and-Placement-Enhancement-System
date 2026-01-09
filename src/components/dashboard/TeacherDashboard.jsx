// src/components/dashboard/TeacherDashboard.jsx
import React from "react";
import { motion } from "framer-motion";
import AnimatedCards from "./AnimatedCards";

export default function TeacherDashboard() {
  return (
    <div>
      <motion.header
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ marginBottom: 12 }}
      >
        <h2 style={{ marginBottom: 6 }}>Teacher Panel</h2>
        <p style={{ color: "var(--muted)" }}>
          Grade assignments, upload materials and manage classes.
        </p>
      </motion.header>

      <section style={{ marginTop: 18 }}>
        <AnimatedCards />
      </section>

      <section style={{ marginTop: 20 }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16 }}>
            <div style={{ background: "var(--card)", padding: 16, borderRadius: 12 }}>
              <h4>Upcoming submissions</h4>
              <p style={{ color: "var(--muted)" }}>3 students have pending submissions.</p>
            </div>

            <div style={{ background: "var(--card)", padding: 16, borderRadius: 12 }}>
              <h4>Quick Actions</h4>
              <button style={{ padding: 8, borderRadius: 8, background: "var(--accent)", color: "#fff", border: "none" }}>
                Create Assignment
              </button>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
