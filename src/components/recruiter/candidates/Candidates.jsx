import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db } from "../../../utils/firebaseConfig";
import { useAuth } from "../../../auth/AuthProvider";
import CandidateCard from "./CandidateCard";
import { motion } from "framer-motion";

export default function Candidates() {
  const { user, loadingAuth } = useAuth();

  const [apps, setApps] = useState([]);
  const [filteredApps, setFilteredApps] = useState([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const [filter, setFilter] = useState("all");

  /* ===============================
     LOAD APPLICATIONS (SAFE)
     =============================== */
  const load = async (recruiterId) => {
    if (!recruiterId) return;

    try {
      setLoadingApps(true);

      const q = query(
        collection(db, "applications"),
        where("recruiterId", "==", recruiterId)
      );

      const snap = await getDocs(q);
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      setApps(data);
      setFilteredApps(data);
    } catch (err) {
      console.error("Failed to load candidates:", err);
    } finally {
      setLoadingApps(false);
    }
  };

  /* ===============================
     LOAD AFTER AUTH READY
     =============================== */
  useEffect(() => {
    if (loadingAuth || !user) return;
    load(user.uid);
  }, [user, loadingAuth]);

  /* ===============================
     FILTER PIPELINE
     =============================== */
  useEffect(() => {
    if (filter === "all") {
      setFilteredApps(apps);
    } else {
      setFilteredApps(apps.filter((a) => a.status === filter));
    }
  }, [filter, apps]);

  /* ===============================
     UPDATE STATUS
     =============================== */
  const updateStatus = async (id, status) => {
    if (!user) return;

    try {
      await updateDoc(doc(db, "applications", id), { status });
      load(user.uid);
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  /* ===============================
     UI STATES
     =============================== */
  if (loadingAuth) {
    return <div className="page-loader">Loading recruiter account…</div>;
  }

  if (!user) return null;

  const total = apps.length;
  const shortlisted = apps.filter((a) => a.status === "shortlisted").length;
  const interviewing = apps.filter((a) => a.status === "interview").length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h2>Candidates</h2>

      {/* KPI HEADER */}
      <div
        style={{
          display: "flex",
          gap: 20,
          marginBottom: 16,
          flexWrap: "wrap",
        }}
      >
        <KPI label="Total Candidates" value={total} />
        <KPI label="Shortlisted" value={shortlisted} />
        <KPI label="Interviewing" value={interviewing} />
      </div>

      {/* FILTER BAR */}
      <div style={{ marginBottom: 16 }}>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="applied">Applied</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="interview">Interview</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* LIST */}
      {loadingApps ? (
        <p>Loading candidates...</p>
      ) : filteredApps.length === 0 ? (
        <p>No candidates found for selected filter.</p>
      ) : (
        filteredApps.map((a) => (
          <CandidateCard
            key={a.id}
            data={a}
            onUpdate={updateStatus}
          />
        ))
      )}
    </motion.div>
  );
}

/* ===============================
   KPI CARD
   =============================== */
function KPI({ label, value }) {
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 10,
        background: "var(--panel)",
        border: "1px solid var(--border)",
        minWidth: 180,
      }}
    >
      <div style={{ fontSize: 12, color: "var(--muted)" }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
    </div>
  );
}
