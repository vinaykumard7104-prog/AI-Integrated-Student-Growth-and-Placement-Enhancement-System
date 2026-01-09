import { motion } from "framer-motion";
import { FiUser, FiFileText } from "react-icons/fi";

/*
  CandidateCard
  - ATS-style candidate pipeline card
  - Backend connected (Firestore)
  - Recruiter-friendly UX
*/

const statusColors = {
  applied: "#3b82f6",
  shortlisted: "#22c55e",
  interview: "#f59e0b",
  rejected: "#ef4444",
};

export default function CandidateCard({ data, onUpdate }) {
  const status = data.status || "applied";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={cardStyle}
    >
      {/* HEADER */}
      <div style={headerStyle}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {/* Avatar */}
          <div style={avatarStyle}>
            <FiUser />
          </div>

          {/* Candidate Info */}
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              Candidate ID: {data.studentId}
            </div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              Applied for Job: {data.jobId || "N/A"}
            </div>
          </div>
        </div>

        {/* STATUS */}
        <span
          style={{
            ...statusBadge,
            background: statusColors[status] || "#64748b",
          }}
        >
          {status.toUpperCase()}
        </span>
      </div>

      {/* META */}
      <div style={metaStyle}>
        <div>
          <div style={metaLabel}>Application ID</div>
          <div style={metaValue}>{data.id}</div>
        </div>

        <div>
          <div style={metaLabel}>Applied On</div>
          <div style={metaValue}>
            {data.createdAt
              ? new Date(data.createdAt).toLocaleDateString()
              : "—"}
          </div>
        </div>
      </div>

      {/* RESUME PLACEHOLDER */}
      <div style={resumeStyle}>
        <FiFileText />
        <span>Resume Attached</span>
      </div>

      {/* ACTIONS */}
      <div style={actionRow}>
        {status === "applied" && (
          <button
            onClick={() => onUpdate(data.id, "shortlisted")}
            style={btnStyle("success")}
          >
            Shortlist
          </button>
        )}

        {status === "shortlisted" && (
          <button
            onClick={() => onUpdate(data.id, "interview")}
            style={btnStyle("warning")}
          >
            Schedule Interview
          </button>
        )}

        {status !== "rejected" && (
          <button
            onClick={() => onUpdate(data.id, "rejected")}
            style={btnStyle("danger")}
          >
            Reject
          </button>
        )}
      </div>
    </motion.div>
  );
}

/* ===============================
   STYLES
   =============================== */

const cardStyle = {
  border: "1px solid var(--border)",
  borderRadius: 14,
  padding: 18,
  background: "var(--panel)",
  marginBottom: 14,
  boxShadow: "0 10px 26px rgba(0,0,0,0.25)",
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 12,
};

const avatarStyle = {
  width: 42,
  height: 42,
  borderRadius: 10,
  background: "linear-gradient(180deg,#6366f1,#8b5cf6)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#fff",
  fontSize: 18,
};

const statusBadge = {
  padding: "6px 12px",
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 700,
  color: "#fff",
};

const metaStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
  gap: 12,
  marginBottom: 12,
};

const metaLabel = {
  fontSize: 11,
  color: "var(--muted)",
};

const metaValue = {
  fontSize: 13,
  fontWeight: 600,
};

const resumeStyle = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  fontSize: 13,
  color: "var(--accent)",
  marginBottom: 14,
};

const actionRow = {
  display: "flex",
  gap: 10,
  flexWrap: "wrap",
};

function btnStyle(type) {
  const map = {
    success: "#22c55e",
    warning: "#f59e0b",
    danger: "#ef4444",
  };

  return {
    padding: "9px 14px",
    borderRadius: 10,
    border: "none",
    cursor: "pointer",
    color: "#fff",
    fontSize: 13,
    fontWeight: 600,
    background: map[type],
  };
}
