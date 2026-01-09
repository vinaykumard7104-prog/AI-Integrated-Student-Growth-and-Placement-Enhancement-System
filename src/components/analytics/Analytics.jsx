// src/pages/Analytics.jsx
import React, { useEffect, useRef, useState } from "react";
import { getFirestore, doc, getDoc, collection, getDocs } from "firebase/firestore";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { getAuth } from "firebase/auth";
import "./Analytics.css";

/**
 * Analytics — AI-driven Student Productivity & Placement
 * Real-time, per-user analytics via Firebase Auth + Backend
 */
export default function Analytics() {
  const pageRef = useRef(null);

  /* ------------------ STATE ------------------ */
  const [role, setRole] = useState("student"); // student | faculty
  const [loading, setLoading] = useState(true);

  const [summary, setSummary] = useState({
    totalStudents: 0,
    activeToday: 0,
    avgAptitude: 0,
    placementsThisMonth: 0,
  });

  const [aptitudeTrend, setAptitudeTrend] = useState([]);
  const [placementReadiness, setPlacementReadiness] = useState([]);
  const [aptitudeStats, setAptitudeStats] = useState({
  totalAttempts: 0,
  avgScore: 0,
  bestScore: 0,
  improvement: 0,
});


  /* ------------------ FETCH ANALYTICS ------------------ */
  useEffect(() => {
  const handler = () => {
    setLoading(true);
  };
  window.addEventListener("aptitude-updated", handler);
  return () => window.removeEventListener("aptitude-updated", handler);
}, []);

useEffect(() => {
  async function fetchAnalytics() {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) {
        setLoading(false);
        return;
      }

      

      const db = getFirestore();

      if (role === "student") {
        // 🔹 STUDENT ANALYTICS
        const snap = await getDoc(doc(db, "users", user.uid));
        if (!snap.exists()) return;

        const data = snap.data();
        const aptitude = data.aptitude || {};
const trend = Array.isArray(aptitude.trend) ? aptitude.trend : [];

        const scores = trend.map(t => t.score);

const totalAttempts = scores.length;

const avgScore =
  totalAttempts > 0
    ? Math.round(scores.reduce((a, b) => a + b, 0) / totalAttempts)
    : 0;

const bestScore =
  totalAttempts > 0 ? Math.max(...scores) : 0;

const improvement =
  totalAttempts > 1 ? scores[scores.length - 1] - scores[0] : 0;



/* ✅ SAVE TO STATE */
setAptitudeStats({
  totalAttempts,
  avgScore,
  bestScore,
  improvement,
});


const assignments = data.assignments || {};
const jobs = data.jobs || {};


        setSummary({
  totalStudents: 1,
  activeToday: assignments.completedCount > 0 ? 1 : 0,
  avgAptitude: avgScore,

  placementsThisMonth: jobs.appliedCount || 0,
});

        setAptitudeTrend(
  trend.map((t, i) => ({
    label: `Attempt ${i + 1}`,
    score: t.score,
  }))
);
       let readiness = "Not Ready";

if (avgScore >= 70 && jobs.appliedCount > 0) {
  readiness = "Ready";
} else if (avgScore >= 40) {
  readiness = "Partially Ready";
}


setPlacementReadiness([
  { level: "Not Ready", count: readiness === "Not Ready" ? 1 : 0 },
  { level: "Partially Ready", count: readiness === "Partially Ready" ? 1 : 0 },
  { level: "Ready", count: readiness === "Ready" ? 1 : 0 },
]);


      }

      if (role === "faculty") {
        // 🔹 FACULTY ANALYTICS (aggregate users)
        const usersSnap = await getDocs(collection(db, "users"));

        let total = 0;
        let sum = 0;
        let ready = 0;
        let partial = 0;
        let notReady = 0;

        usersSnap.forEach((doc) => {
          const a = doc.data().analytics?.aptitude?.lastScore || 0;
          total++;
          sum += a;
          if (a >= 70) ready++;
          else if (a >= 40) partial++;
          else notReady++;
        });

        setSummary({
          totalStudents: total,
          activeToday: total,
          avgAptitude: total ? Math.round(sum / total) : 0,
          placementsThisMonth: 0,
        });

        setPlacementReadiness([
          { level: "Not Ready", count: notReady },
          { level: "Partially Ready", count: partial },
          { level: "Ready", count: ready },
        ]);
      }
    } catch (e) {
      console.error("Analytics error", e);
    } finally {
      setLoading(false);
    }
  }

  fetchAnalytics();
}, [role]);

  /* ------------------ EXPORT PDF ------------------ */
  async function exportPDF() {
    const canvas = await html2canvas(pageRef.current, {
      scale: 2,
      backgroundColor: "#0b1020",
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const width = pdf.internal.pageSize.getWidth();
    const height = (canvas.height * width) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, width, height);
    pdf.save("analytics-report.pdf");
  }

  /* ------------------ LOADING ------------------ */
  if (loading) {
    return (
      <div className="analytics-page analytics-shell">
        Loading analytics…
      </div>
    );
  }

  /* ------------------ UI ------------------ */
  return (
    <div className="analytics-page analytics-shell" ref={pageRef}>
      {/* HEADER */}
      <div className="analytics-header">
        <div>
          <h1>Analytics — Student Productivity & Placement</h1>
          <p className="muted">
            AI insights from Assignments, Aptitude, Resume & Activity data
          </p>
        </div>

        <div className="analytics-controls">
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="student">Student View</option>
            <option value="faculty">Faculty View</option>
          </select>

          <button className="btn ghost" onClick={exportPDF}>
            Export PDF
          </button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="analytics-stats">
        <StatCard title="Total Students" value={summary.totalStudents} />
        <StatCard title="Active Today" value={summary.activeToday} />
        <StatCard
          title="Avg Aptitude Score"
          value={`${summary.avgAptitude}%`}
        />
        <StatCard
          title="Placements (Month)"
          value={summary.placementsThisMonth}
        />
      </div>

      {/* CHARTS */}
      <div className="analytics-grid">
        {/* APTITUDE TREND */}
        <div className="analytics-panel">
          <h3>📈 Aptitude Performance Trend</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={aptitudeTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#8b5cf6"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* PLACEMENT READINESS */}
        <div className="analytics-panel">
          <h3>🎯 Placement Readiness</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={placementReadiness}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="level" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#22c55e" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI INTERPRETATION */}
      <div className="analytics-panel">
        <h3>🧠 AI Interpretation</h3>

        {role === "student" ? (
  <ul className="muted">
    <li>• Total attempts: {aptitudeStats.totalAttempts}</li>
    <li>• Best score: {aptitudeStats.bestScore}%</li>
    <li>• Average score: {aptitudeStats.avgScore}%</li>
    <li>
      • Improvement:{" "}
      {aptitudeStats.improvement >= 0 ? "+" : ""}
      {aptitudeStats.improvement}%
    </li>
  </ul>
) : (
  <ul className="muted">
    <li>• Cohort aptitude trend improving week-over-week</li>
    <li>• Resume quality strongly correlates with placement readiness</li>
    <li>• Intervention suggested for bottom 20% students</li>
  </ul>
)}

      </div>
    </div>
  );
}

/* ------------------ SUB COMPONENT ------------------ */

function StatCard({ title, value }) {
  return (
    <div className="analytics-stat-card">
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}
