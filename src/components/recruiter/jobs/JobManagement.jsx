import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db } from "../../../utils/firebaseConfig";
import { useAuth } from "../../../auth/AuthProvider";
import JobCard from "./JobCard";
import JobFormModal from "./JobFormModal";
import { motion } from "framer-motion";

export default function JobManagement() {
  const { user, loadingAuth } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [open, setOpen] = useState(false);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [filter, setFilter] = useState("all");

  /* ===============================
     FETCH JOBS (SAFE)
     =============================== */
  const fetchJobs = async (recruiterId) => {
    if (!recruiterId) return;

    try {
      setLoadingJobs(true);

      const q = query(
        collection(db, "jobs"),
        where("recruiterId", "==", recruiterId)
      );

      const snap = await getDocs(q);
      const jobData = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      setJobs(jobData);
      setFilteredJobs(jobData);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
    } finally {
      setLoadingJobs(false);
    }
  };

  /* ===============================
     LOAD JOBS AFTER AUTH READY
     =============================== */
  useEffect(() => {
    if (loadingAuth || !user) return;
    fetchJobs(user.uid);
  }, [user, loadingAuth]);

  /* ===============================
     FILTER JOBS BY STATUS
     =============================== */
  useEffect(() => {
    if (filter === "all") {
      setFilteredJobs(jobs);
    } else {
      setFilteredJobs(jobs.filter((j) => j.status === filter));
    }
  }, [filter, jobs]);

  /* ===============================
     CREATE JOB
     =============================== */
  const createJob = async (data) => {
    if (!user) return;

    try {
      await addDoc(collection(db, "jobs"), {
        ...data,
        recruiterId: user.uid,
        status: "open",
        createdAt: Date.now(),
      });

      setOpen(false);
      fetchJobs(user.uid);
    } catch (err) {
      console.error("Failed to create job:", err);
    }
  };

  /* ===============================
     CLOSE JOB
     =============================== */
  const closeJob = async (id) => {
    try {
      await updateDoc(doc(db, "jobs", id), { status: "closed" });
      fetchJobs(user.uid);
    } catch (err) {
      console.error("Failed to close job:", err);
    }
  };

  /* ===============================
     UI STATES
     =============================== */
  if (loadingAuth) {
    return <div className="page-loader">Loading recruiter account…</div>;
  }

  if (!user) return null;

  const openJobs = jobs.filter((j) => j.status === "open").length;
  const closedJobs = jobs.filter((j) => j.status === "closed").length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h2>Job Management</h2>

      {/* INSIGHTS HEADER */}
      <div
        style={{
          display: "flex",
          gap: 20,
          marginBottom: 16,
          flexWrap: "wrap",
        }}
      >
        <InsightCard label="Total Jobs" value={jobs.length} />
        <InsightCard label="Open Jobs" value={openJobs} />
        <InsightCard label="Closed Jobs" value={closedJobs} />
      </div>

      {/* ACTION BAR */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Jobs</option>
            <option value="open">Open Jobs</option>
            <option value="closed">Closed Jobs</option>
          </select>
        </div>

        <button onClick={() => setOpen(true)}>➕ Post Job</button>
      </div>

      {/* JOB LIST */}
      {loadingJobs ? (
        <p>Loading jobs...</p>
      ) : filteredJobs.length === 0 ? (
        <p>No jobs found for selected filter.</p>
      ) : (
        filteredJobs.map((job) => (
          <JobCard
            key={job.id}
            job={{
              ...job,
              daysOpen: Math.floor(
                (Date.now() - job.createdAt) / (1000 * 60 * 60 * 24)
              ),
            }}
            onClose={() => closeJob(job.id)}
          />
        ))
      )}

      {/* CREATE JOB MODAL */}
      {open && (
        <JobFormModal
          onSubmit={createJob}
          onClose={() => setOpen(false)}
        />
      )}
    </motion.div>
  );
}

/* ===============================
   SMALL KPI CARD
   =============================== */
function InsightCard({ label, value }) {
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 10,
        background: "var(--panel)",
        border: "1px solid var(--border)",
        minWidth: 160,
      }}
    >
      <div style={{ fontSize: 12, color: "var(--muted)" }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
    </div>
  );
}
