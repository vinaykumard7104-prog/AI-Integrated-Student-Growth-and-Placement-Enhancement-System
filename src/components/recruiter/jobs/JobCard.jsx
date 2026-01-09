import { motion } from "framer-motion";

/*
  JobCard
  - Enterprise ATS-style card
  - Used by Recruiter Dashboard
  - Backend-connected (no fake data)
*/

export default function JobCard({ job, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.015 }}
      transition={{ duration: 0.25 }}
      style={{
        padding: 20,
        marginTop: 16,
        borderRadius: 14,
        background: "var(--panel)",
        border: "1px solid var(--border)",
        boxShadow: "0 10px 26px rgba(0,0,0,0.25)",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 12,
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
            {job.title}
          </h3>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            {job.location || "Remote"} • {job.type || "Full Time"}
          </div>
        </div>

        {/* STATUS BADGE */}
        <span
          style={{
            padding: "6px 12px",
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 700,
            textTransform: "uppercase",
            color: job.status === "open" ? "#22c55e" : "#ef4444",
            background:
              job.status === "open"
                ? "rgba(34,197,94,0.12)"
                : "rgba(239,68,68,0.12)",
          }}
        >
          {job.status}
        </span>
      </div>

      {/* DETAILS */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: 12,
          fontSize: 13,
          marginBottom: 14,
        }}
      >
        <Detail label="Experience" value={job.experience || "0–2 yrs"} />
        <Detail label="Salary" value={job.salary || "Not disclosed"} />
        <Detail
          label="Posted On"
          value={
            job.createdAt
              ? new Date(job.createdAt).toLocaleDateString()
              : "—"
          }
        />
      </div>

      {/* DESCRIPTION */}
      {job.description && (
        <p
          style={{
            fontSize: 14,
            color: "var(--muted)",
            marginBottom: 14,
            lineHeight: 1.6,
          }}
        >
          {job.description}
        </p>
      )}

      {/* ACTIONS */}
      <div style={{ display: "flex", gap: 10 }}>
        {job.status === "open" && (
          <button
            onClick={onClose}
            style={actionBtnStyle}
          >
            Close Job
          </button>
        )}
      </div>
    </motion.div>
  );
}

/* ===============================
   SMALL DETAIL BLOCK
   =============================== */
function Detail({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: "var(--muted)" }}>{label}</div>
      <div style={{ fontWeight: 600 }}>{value}</div>
    </div>
  );
}

/* ===============================
   BUTTON STYLE
   =============================== */
const actionBtnStyle = {
  padding: "10px 14px",
  borderRadius: 10,
  background: "transparent",
  border: "1px solid var(--border)",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
  color: "var(--fg)",
};
