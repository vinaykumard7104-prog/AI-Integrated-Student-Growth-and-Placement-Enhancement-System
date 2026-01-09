import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db } from "../../../utils/firebaseConfig";
import { useAuth } from "../../../auth/AuthProvider";
import { motion } from "framer-motion";

export default function Interviews() {
  const { user, loadingAuth } = useAuth();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    candidateId: "",
    jobId: "",
    date: "",
    time: "",
    mode: "Online",
  });

  /* ===============================
     LOAD INTERVIEWS
     =============================== */
  const loadInterviews = async (recruiterId) => {
    if (!recruiterId) return;

    try {
      setLoading(true);

      const q = query(
        collection(db, "interviews"),
        where("recruiterId", "==", recruiterId)
      );

      const snap = await getDocs(q);
      setInterviews(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error("Failed to load interviews:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (loadingAuth) return;
    if (!user) return;

    loadInterviews(user.uid);
  }, [user, loadingAuth]);

  /* ===============================
     CREATE INTERVIEW
     =============================== */
  const scheduleInterview = async () => {
    if (!user) return;

    try {
      await addDoc(collection(db, "interviews"), {
        recruiterId: user.uid,
        candidateId: form.candidateId,
        jobId: form.jobId,
        date: form.date,
        time: form.time,
        mode: form.mode,
        status: "scheduled",
        createdAt: Date.now(),
      });

      setOpen(false);
      setForm({
        candidateId: "",
        jobId: "",
        date: "",
        time: "",
        mode: "Online",
      });

      loadInterviews(user.uid);
    } catch (err) {
      console.error("Failed to schedule interview:", err);
    }
  };

  /* ===============================
     UPDATE STATUS
     =============================== */
  const updateStatus = async (id, status) => {
    await updateDoc(doc(db, "interviews", id), { status });
    loadInterviews(user.uid);
  };

  /* ===============================
     UI STATES
     =============================== */
  if (loadingAuth) {
    return <div className="page-loader">Loading recruiter account…</div>;
  }

  if (!user) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h2>Interview Management</h2>

      <button onClick={() => setOpen(true)}>➕ Schedule Interview</button>

      {loading ? (
        <p>Loading interviews...</p>
      ) : interviews.length === 0 ? (
        <p>No interviews scheduled yet.</p>
      ) : (
        interviews.map((i) => (
          <motion.div
            key={i.id}
            style={cardStyle}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div style={{ fontWeight: 700 }}>
              Candidate: {i.candidateId}
            </div>
            <div>Job ID: {i.jobId}</div>
            <div>
              Date: {i.date} at {i.time}
            </div>
            <div>Mode: {i.mode}</div>

            <div style={{ marginTop: 6 }}>
              Status:{" "}
              <b style={{ textTransform: "uppercase" }}>{i.status}</b>
            </div>

            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              {i.status !== "completed" && (
                <button onClick={() => updateStatus(i.id, "completed")}>
                  Mark Completed
                </button>
              )}
              {i.status !== "cancelled" && (
                <button onClick={() => updateStatus(i.id, "cancelled")}>
                  Cancel
                </button>
              )}
            </div>
          </motion.div>
        ))
      )}

      {/* MODAL */}
      {open && (
        <div style={modalStyle}>
          <h3>Schedule Interview</h3>

          <input
            placeholder="Candidate ID"
            value={form.candidateId}
            onChange={(e) =>
              setForm({ ...form, candidateId: e.target.value })
            }
          />

          <input
            placeholder="Job ID"
            value={form.jobId}
            onChange={(e) => setForm({ ...form, jobId: e.target.value })}
          />

          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />

          <input
            type="time"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
          />

          <select
            value={form.mode}
            onChange={(e) => setForm({ ...form, mode: e.target.value })}
          >
            <option>Online</option>
            <option>Offline</option>
          </select>

          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <button onClick={scheduleInterview}>Save</button>
            <button onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

/* ===============================
   STYLES
   =============================== */
const cardStyle = {
  border: "1px solid var(--border)",
  borderRadius: 10,
  padding: 14,
  marginTop: 12,
  background: "var(--panel)",
};

const modalStyle = {
  marginTop: 20,
  padding: 16,
  border: "1px solid var(--border)",
  borderRadius: 10,
  background: "var(--panel)",
  display: "flex",
  flexDirection: "column",
  gap: 8,
};
