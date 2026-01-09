import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../../utils/firebaseConfig";
import { useAuth } from "../../../auth/AuthProvider";
import { motion } from "framer-motion";
import {
  FiBriefcase,
  FiCheckCircle,
  FiXCircle,
  FiUsers,
  FiCalendar,
  FiTrendingUp,
} from "react-icons/fi";

/*
  Recruiter Dashboard Overview
  - Real Firestore-backed KPIs
  - ATS-style executive summary
  - Enterprise animation & layout
*/

export default function Overview() {
  const { user, loadingAuth } = useAuth();

  const [stats, setStats] = useState({
    totalJobs: 0,
    openJobs: 0,
    closedJobs: 0,
    applications: 0,
    interviews: 0,
    conversionRate: 0,
  });

  const [loading, setLoading] = useState(true);

  /* ===============================
     LOAD DASHBOARD STATS
     =============================== */
  const load = async (recruiterId) => {
    if (!recruiterId) return;

    try {
      setLoading(true);

      // Jobs
      const jobsSnap = await getDocs(
        query(collection(db, "jobs"), where("recruiterId", "==", recruiterId))
      );

      const openJobs = jobsSnap.docs.filter(
        (j) => j.data().status === "open"
      ).length;

      const closedJobs = jobsSnap.docs.filter(
        (j) => j.data().status === "closed"
      ).length;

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

      const conversionRate =
        appsSnap.size === 0
          ? 0
          : Math.round((interviewsSnap.size / appsSnap.size) * 100);

      setStats({
        totalJobs: jobsSnap.size,
        openJobs,
        closedJobs,
        applications: appsSnap.size,
        interviews: interviewsSnap.size,
        conversionRate,
      });
    } catch (err) {
      console.error("Failed to load recruiter overview:", err);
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

    load(user.uid);
  }, [user, loadingAuth]);

  /* ===============================
     UI STATES
     =============================== */
  if (loadingAuth) {
    return <div className="page-loader">Loading recruiter dashboard…</div>;
  }

  if (!user) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      {/* HEADER */}
      <div style={{ marginBottom: 22 }}>
        <h2 style={{ marginBottom: 6 }}>Recruiter Overview</h2>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>
          High-level hiring performance and pipeline insights
        </p>
      </div>

      {loading ? (
        <p>Loading insights...</p>
      ) : (
        <>
          {/* KPI GRID */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 20,
              marginBottom: 26,
            }}
          >
            <StatCard
              icon={<FiBriefcase />}
              title="Total Jobs"
              value={stats.totalJobs}
            />
            <StatCard
              icon={<FiCheckCircle />}
              title="Open Jobs"
              value={stats.openJobs}
            />
            <StatCard
              icon={<FiXCircle />}
              title="Closed Jobs"
              value={stats.closedJobs}
            />
            <StatCard
              icon={<FiUsers />}
              title="Applications"
              value={stats.applications}
            />
            <StatCard
              icon={<FiCalendar />}
              title="Interviews"
              value={stats.interviews}
            />
            <StatCard
              icon={<FiTrendingUp />}
              title="Conversion Rate"
              value={`${stats.conversionRate}%`}
            />
          </div>

          {/* SUMMARY PANEL */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            style={{
              padding: 22,
              borderRadius: 14,
              background: "var(--panel)",
              border: "1px solid var(--border)",
            }}
          >
            <h3 style={{ marginBottom: 10 }}>Hiring Summary</h3>
            <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.6 }}>
              You currently have <b>{stats.openJobs}</b> active job openings
              receiving applications. Approximately{" "}
              <b>{stats.conversionRate}%</b> of applicants are moving forward to
              the interview stage, indicating the effectiveness of your job
              postings and screening process.
            </p>
          </motion.div>
        </>
      )}
    </motion.div>
  );
}

/* ===============================
   KPI CARD
   =============================== */
function StatCard({ icon, title, value }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      style={{
        padding: 20,
        borderRadius: 16,
        background: "var(--panel)",
        border: "1px solid var(--border)",
        boxShadow: "0 12px 28px rgba(0,0,0,0.28)",
        display: "flex",
        gap: 14,
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: "linear-gradient(180deg,#6366f1,#8b5cf6)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
          fontSize: 20,
        }}
      >
        {icon}
      </div>

      <div>
        <div style={{ fontSize: 13, color: "var(--muted)" }}>{title}</div>
        <div style={{ fontSize: 30, fontWeight: 800 }}>{value}</div>
      </div>
    </motion.div>
  );
}
