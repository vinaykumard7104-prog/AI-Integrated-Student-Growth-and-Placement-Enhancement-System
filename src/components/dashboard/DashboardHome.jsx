// AnimatedCards.jsx (create this file at src/components/dashboard/AnimatedCards.jsx)
import React from "react";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0, scale: 0.98 },
  show: {
    opacity: 1,
    scale: 1,
    transition: {
      staggerChildren: 0.10,
      delayChildren: 0.08,
      when: "beforeChildren",
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.46, ease: [0.22, 1, 0.36, 1] } },
};

export default function AnimatedCards() {
  const items = [
    { id: "apt", title: "Aptitude", desc: "Start tests and track progress." },
    { id: "resume", title: "Resume Builder", desc: "Improve resume strength." },
    { id: "interview", title: "Mock Interviews", desc: "Practice and get feedback." },
    { id: "mentor", title: "Mentor Chat", desc: "Ask study & placement questions." },
    { id: "jobs", title: "Job Matcher", desc: "Find matching job roles." },
    { id: "analytics", title: "Analytics", desc: "See progress & cohort metrics." },
  ];

  return (
    <motion.div
      className="grid"
      variants={containerVariants}
      initial="hidden"
      animate="show"
      role="list"
      aria-label="Dashboard modules"
    >
      {items.map((it) => (
        <motion.article
          key={it.id}
          className="card"
          variants={cardVariants}
          role="listitem"
          whileHover={{
            y: -8,
            scale: 1.02,
            boxShadow: "0 20px 50px rgba(10,20,60,0.12)",
            transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
          }}
          whileTap={{ scale: 0.99 }}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              // (optional) navigate or open module
            }
          }}
        >
          <h4 style={{ margin: 0 }}>{it.title}</h4>
          <p style={{ marginTop: 8, color: "var(--muted)" }}>{it.desc}</p>
        </motion.article>
      ))}
    </motion.div>
  );
}
