import React from "react";
import { motion } from "framer-motion";

const container = {
  hidden: { opacity: 0, scale: 0.98 },
  show: {
    opacity: 1,
    scale: 1,
    transition: {
      staggerChildren: 0.10,
      delayChildren: 0.08,
    },
  },
};

const card = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function AnimatedCards() {
  const items = [
    { title: "Aptitude", desc: "Start tests and track progress." },
    { title: "Resume Builder", desc: "Improve resume strength." },
    { title: "Mock Interviews", desc: "Practice with AI." },
    { title: "Mentor Chat", desc: "Ask study & placement doubts." },
    { title: "Job Matcher", desc: "Find matched jobs and roles." },
    { title: "Analytics", desc: "View performance statistics." },
  ];

  return (
    <motion.div
      className="grid"
      variants={container}
      initial="hidden"
      animate="show"
    >
      {items.map((it, i) => (
        <motion.div
          key={i}
          className="card"
          variants={card}
          whileHover={{
            y: -8,
            scale: 1.03,
            boxShadow: "0 18px 48px rgba(0,0,0,0.12)",
          }}
          whileTap={{ scale: 0.98 }}
        >
          <h4>{it.title}</h4>
          <p>{it.desc}</p>
        </motion.div>
      ))}
    </motion.div>
  );
}
