// src/components/dashboard/HRDashboard.jsx
import React from "react";
import { motion } from "framer-motion";
import AnimatedCards from "./AnimatedCards";

export default function HRDashboard() {
  return (
    <div>
      <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ marginBottom: 12 }}>
        <h2 style={{ marginBottom: 6 }}>Placement / HR Panel</h2>
        <p style={{ color: "var(--muted)" }}>Post jobs, shortlist candidates and manage placement drives.</p>
      </motion.header>

      <section style={{ marginTop: 18 }}>
        <AnimatedCards />
      </section>

      <section style={{ marginTop: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} style={{ background: "var(--card)", padding: 16, borderRadius: 12 }}>
            <h4>Open Roles</h4>
            <p style={{ color: "var(--muted)" }}>12 active job posts</p>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} style={{ background: "var(--card)", padding: 16, borderRadius: 12 }}>
            <h4>Shortlisted</h4>
            <p style={{ color: "var(--muted)" }}>5 candidates shortlisted</p>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} style={{ background: "var(--card)", padding: 16, borderRadius: 12 }}>
            <h4>Drive Status</h4>
            <p style={{ color: "var(--muted)" }}>Upcoming: 1 campus drive</p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
