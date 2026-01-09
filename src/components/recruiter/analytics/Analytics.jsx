import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "../../../utils/firebaseConfig";
import { useAuth } from "../../../auth/AuthProvider";
import { motion } from "framer-motion";

/*
  Recruiter Analytics
  - Real Firestore-backed hiring metrics
  - ATS-style funnel view
  - Smooth animated stat cards
*/

export default function RecruiterAnalytics() {
  const { user, loadingAuth } = useAuth();

  const [stats, setStats] = useState({
    totalJobs: 0,
    totalApplications: 0,
    shortlisted: 0,
    rejected: 0,
    interviews: 0,
    completedInterviews: 0,
  });

  const [loading, setLoading] = useState(true);

  /* ===============================
     LOAD ANALYTICS DATA
     =============================== */
  const loadAnalytics = async (recruiterId) => {
    if (!recruiterId) return;

    try {
      setLoading(true);

      // Jobs
      const jobsSnap = await getDocs(
        query(
          collection(db, "jobs"),
          where("recruiterId", "==", recruiterId)
        )
      );

      // Applications
      const appsSnap = await getDocs(
        query(
          collection(db, "applications"),
          where("recruiterId", "==", recruiterId)
        )
      );

      // Interviews
      const interviewsSnap = await getDocs(
        query(
          collection(db, "interviews"),
          where("recruiterId", "==", recruiterId)
        )
      );

      let shortlisted = 0;
      let rejected = 0;

      appsSnap.forEach((doc) => {
        const status = doc.data().status;
        if (status === "shortlisted") shortlisted++;
        if (status === "rejected") rejected++;
      });

      let completedInterviews = 0;
      interviewsSnap.forEach((doc) => {
        if (doc.data().status === "completed") {
          completedInterviews++;
        }
      });

      setStats({
        totalJobs: jobsSnap.size,
        totalApplications: appsSnap.size,
        shortlisted,
        rejected,
        interviews: interviewsSnap.size,
        completedInterviews,
      });
    } catch (err) {
      console.error("Failed to load analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ===============================
     LOAD AFTER AUTH READY
     =============================== */
  useEffect(() => {
    if (loadingAuth) return;
    if (!user) return;

    loadAnalytics(user.uid);
  }, [user, loadingAuth]);

  /* ===============================
     UI STATES
     =============================== */
  if (loadingAuth) {
    return <div className="page-loader">Loading recruiter analytics…</div>;
  }

  if (!user) return null;

  return (
    <div>
      <h2 style={{ marginBottom: 8 }}>Recruiter Analytics</h2>
      <p style={{ color: "var(--muted)", marginBottom: 22 }}>
        Hiring funnel & performance insights
      </p>

      {loading ? (
        <p>Loading analytics...</p>
      ) : (
        <>
          {/* KPI GRID */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 20,
              marginBottom: 30,
            }}
          >
            <StatCard title="Total Jobs" value={stats.totalJobs} />
            <StatCard title="Applications" value={stats.totalApplications} />
            <StatCard title="Shortlisted" value={stats.shortlisted} />
            <StatCard title="Rejected" value={stats.rejected} />
            <StatCard title="Interviews" value={stats.interviews} />
            <StatCard
              title="Completed Interviews"
              value={stats.completedInterviews}
            />
          </div>

          {/* FUNNEL */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              padding: 22,
              borderRadius: 14,
              background: "var(--panel)",
              border: "1px solid var(--border)",
            }}
          >
            <h3 style={{ marginBottom: 12 }}>Hiring Funnel</h3>

            <FunnelRow label="Applications" value={stats.totalApplications} />
            <FunnelRow label="Shortlisted" value={stats.shortlisted} />
            <FunnelRow label="Interviews" value={stats.interviews} />
            <FunnelRow
              label="Completed"
              value={stats.completedInterviews}
            />
            <FunnelRow label="Rejected" value={stats.rejected} />
          </motion.div>
        </>
      )}
    </div>
  );
}

/* ===============================
   STAT CARD
   =============================== */
function StatCard({ title, value }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{
        padding: 22,
        borderRadius: 14,
        background: "var(--panel)",
        border: "1px solid var(--border)",
        boxShadow: "0 10px 26px rgba(0,0,0,0.28)",
      }}
    >
      <div style={{ fontSize: 13, color: "var(--muted)" }}>{title}</div>
      <div style={{ fontSize: 34, fontWeight: 800 }}>{value}</div>
    </motion.div>
  );
}

/* ===============================
   FUNNEL ROW
   =============================== */
function FunnelRow({ label, value }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "10px 0",
        borderBottom: "1px dashed var(--border)",
        fontSize: 14,
      }}
    >
      <span>{label}</span>
      <span style={{ fontWeight: 700 }}>{value}</span>
    </div>
  );
}
