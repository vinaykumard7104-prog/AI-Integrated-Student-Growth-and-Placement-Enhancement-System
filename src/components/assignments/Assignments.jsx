// src/components/assignments/Assignments.jsx
import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import {
  FaCheckCircle,
  FaClock,
  FaDownload,
  FaPlay,
  FaUpload,
  FaCalendarAlt,
  FaBookOpen,
  FaUsers,
  FaExternalLinkAlt,
} from "react-icons/fa";
import "./Assignments.css";
import { getAuth } from "firebase/auth";
import { getFirestore, doc, updateDoc, increment } from "firebase/firestore";


/**
 * Storage key base: state will be saved under BASE_KEY + userEmail
 */
const BASE_KEY = "assignments_v2_";

/* ---------- Helpers ---------- */

function addDaysISO(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

/* sample quiz questions */
function sampleQuizQuestions() {
  return [
    { q: "If x+2=7 then x=", options: ["4", "5", "3", "6"], answer: 1 },
    { q: "Binary of 5 is", options: ["101", "011", "110", "100"], answer: 0 },
    { q: "Big O of linear search is", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], answer: 2 },
  ];
}

/* default tasks (starter) */
function defaultTasks() {
  return [
    { id: "t1", title: "Company-wise Aptitude Practice", desc: "Solve 100 curated aptitude questions (daily 20).", due: addDaysISO(7), difficulty: "Medium", completed: false, completedAt: null },
    { id: "t2", title: "Data Structures Crash Revision", desc: "Revise arrays, stacks, queues and trees.", due: addDaysISO(10), difficulty: "Hard", completed: false, completedAt: null },
    { id: "t3", title: "Resume polish & AI score", desc: "Update your resume and run the resume scorer.", due: addDaysISO(4), difficulty: "Easy", completed: false, completedAt: null },
    { id: "t4", title: "Mock Interview (Behavioral)", desc: "Book a 30-min mock interview with mentor.", due: addDaysISO(14), difficulty: "Easy", completed: false, completedAt: null },
  ];
}

/* map task title -> helpful resource link */
function getTaskResourceLink(title) {
  const t = (title || "").toLowerCase();
  if (t.includes("aptitude")) return "https://www.indiabix.com/aptitude/questions-and-answers/";
  if (t.includes("data")) return "https://www.geeksforgeeks.org/data-structures/";
  if (t.includes("resume")) return "https://www.themuse.com/advice/resume-writing";
  if (t.includes("mock") || t.includes("interview")) return "https://www.pramp.com/";
  return "https://www.google.com/search?q=placement+preparation";
}

/* right-column resources with real links */
const RESOURCE_LINKS = [
  {
    id: "r1",
    title: "Aptitude Crash Course (YouTube)",
    meta: "playlist • 10+ hours",
    link: "https://www.youtube.com/playlist?list=PLfS5n2M8a1b1NUsN7sH3Yv2p-B9s6TgXk",
  },
  {
    id: "r2",
    title: "System Design Notes (tutorial)",
    meta: "articles & guides",
    link: "https://www.scaler.com/topics/system-design/",
  },
  {
    id: "r3",
    title: "Resume Writing Guide",
    meta: "sample templates & tips",
    link: "https://www.livecareer.com/resources/resume-writing",
  },
];
/* ---------- NEW RESOURCE PLAYLIST HUB ---------- */

const RESOURCE_CATEGORIES = [
  {
    category: "Aptitude & Reasoning",
    items: [
      {
        title: "IndiaBix – Aptitude Practice",
        link: "https://www.indiabix.com/aptitude/questions-and-answers/",
      },
      {
        title: "Aptitude & Reasoning Full Playlist",
        link: "https://www.youtube.com/playlist?list=PL7C-DWw0pE6e6sFh5xVQGq2pY5rW5fH7E",
      },
    ],
  },
  {
    category: "DSA & Coding",
    items: [
      {
        title: "Striver A2Z DSA Course",
        link: "https://takeuforward.org/strivers-a2z-dsa-course/",
      },
      {
        title: "Abdul Bari – Data Structures",
        link: "https://www.youtube.com/playlist?list=PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O",
      },
      {
        title: "LeetCode Practice",
        link: "https://leetcode.com/problemset/all/",
      },
    ],
  },
  {
    category: "CS Fundamentals",
    items: [
      {
        title: "Operating Systems – Gate Smashers",
        link: "https://www.youtube.com/playlist?list=PLxCzCOWd7aiGFBD2-2joCpWOLUrDLvVV_",
      },
      {
        title: "DBMS – Gate Smashers",
        link: "https://www.youtube.com/playlist?list=PLxCzCOWd7aiFAN6I8CuViBuCdJgiOkT2Y",
      },
    ],
  },
  {
    category: "Interview & Resume",
    items: [
      {
        title: "HR Interview Questions Playlist",
        link: "https://www.youtube.com/playlist?list=PL9ooVrP1hQOGpY8mZ6Hn6zPz3nN0wE9WZ",
      },
      {
        title: "Resume Writing Guide",
        link: "https://www.livecareer.com/resources/resume-writing",
      },
    ],
  },
];
 

/* roadmap steps */
const ROADMAP = [
  { id: "rm1", title: "Strengthen Aptitude", link: "https://www.indiabix.com/aptitude/questions-and-answers/" },
  { id: "rm2", title: "DSA Practice (Arrays → Trees)", link: "https://www.geeksforgeeks.org/data-structures/" },
  { id: "rm3", title: "Build Projects", link: "https://github.com/" },
  { id: "rm4", title: "Polish Resume", link: "https://www.livecareer.com/resources/resume-writing" },
  { id: "rm5", title: "Mock Interviews", link: "https://www.pramp.com/" },
];

/* load/save per-user */
function loadState(email) {
  try {
    const raw = localStorage.getItem(BASE_KEY + email);
    if (!raw) {
      return {
        tasks: defaultTasks(),
        resumeFile: null,
        mocks: [],
        progress: { streak: 0, lastStreakDay: null, dailyGoal: 1 },
      };
    }
    return JSON.parse(raw);
  } catch (e) {
    console.warn("loadState error", e);
    return { tasks: defaultTasks(), resumeFile: null, mocks: [], progress: { streak: 0, lastStreakDay: null, dailyGoal: 1 } };
  }
}

function saveState(email, state) {
  try {
    localStorage.setItem(BASE_KEY + email, JSON.stringify(state));
  } catch (e) {
    console.warn("saveState error", e);
  }
}

/* ---------- Main Component ---------- */
export default function Assignments() {
  const { user } = useAuth();
  const email = (user && user.email) || "guest@local";
  const navigate = useNavigate();

  const persisted = loadState(email);

  const [tasks, setTasks] = useState(persisted.tasks);
  const [resumeFile, setResumeFile] = useState(persisted.resumeFile || null);
  const [mocks, setMocks] = useState(persisted.mocks || []);
  const [progress, setProgress] = useState(persisted.progress || { streak: 0, lastStreakDay: null, dailyGoal: 1 });
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizTimeLeft, setQuizTimeLeft] = useState(60);
  const [setQuizStarted] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const quizTimerRef = useRef(null);

  useEffect(() => {
    saveState(email, { tasks, resumeFile, mocks, progress });
  }, [email, tasks, resumeFile, mocks, progress]);

  useEffect(() => {
    return () => {
      if (quizTimerRef.current) clearInterval(quizTimerRef.current);
    };
  }, []);

  useEffect(() => {
  const auth = getAuth();
  const db = getFirestore();
  const user = auth.currentUser;
  if (!user) return;

  const completed = tasks.filter(t => t.completed).length;

  updateDoc(doc(db, "users", user.uid), {
    assignments: {
      totalTasks: tasks.length,
      completedTasks: completed,
      streak: progress.streak,
      updatedAt: Date.now()
    }
  }).catch(console.error);

}, [tasks, progress.streak]);


  /* Derived */
  const completedCount = tasks.filter(t => t.completed).length;
  const progressPct = Math.round((completedCount / Math.max(1, tasks.length)) * 100);

  /* compute 7-day analytics from tasks' completedAt */
  function computeLast7DaysCounts() {
    const counts = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      counts[d.toISOString().slice(0, 10)] = 0;
    }
    tasks.forEach((t) => {
      if (t.completedAt) {
        const d = t.completedAt.slice(0, 10);
        if (counts[d] !== undefined) counts[d] += 1;
      }
    });
    return counts; // { '2025-12-01': 1, ... }
  }

  const last7Counts = computeLast7DaysCounts();
  const last7Keys = Object.keys(last7Counts);
  const maxCount = Math.max(...Object.values(last7Counts), 1);

  /* ---------- Handlers ---------- */

  const toggleComplete = (id) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== id) return t;
      if (!t.completed) {
        // marking complete: set completedAt
        const completedAt = new Date().toISOString();
        // 🔥 SAVE ASSIGNMENT ANALYTICS TO FIRESTORE
const auth = getAuth();
const db = getFirestore();
const user = auth.currentUser;

if (user) {
  const todayKey = new Date().toISOString().slice(0, 10);

updateDoc(doc(db, "users", user.uid), {
  "assignments.completedCount": increment(1),
  "assignments.lastCompletedAt": completedAt,
  "assignments.updatedAt": Date.now(),

  // 🔥 ADD THESE LINES (DO NOT REMOVE ABOVE)
  [`activity.daily.${todayKey}.assignmentsCompleted`]: increment(1),
  "activity.lastActiveAt": Date.now(),
});

}
        // update daily goal/streak
        const day = completedAt.slice(0, 10);
        setProgress(p => {
          const next = { ...p };
          // count today's completed tasks (we must compute from tasks + this completion)
          // easier: compute today's completions from current tasks then add 1 for this change
          const today = day;
          const todaysCount = (tasks.filter(x => x.completedAt && x.completedAt.slice(0, 10) === today).length) + 1;
          if (todaysCount >= next.dailyGoal && next.lastStreakDay !== today) {
            next.streak = (next.streak || 0) + 1;
            next.lastStreakDay = today;
          }
          return next;
        });
        return { ...t, completed: true, completedAt };
      } else {
        // unmark
        return { ...t, completed: false, completedAt: null };
      }
    }));
  };

  const removeTask = (id) => {
    if (!window.confirm("Remove this task?")) return;
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const addTask = () => {
    const title = window.prompt("Task title (e.g. 'System Design Notes'):");
    if (!title) return;
    const desc = window.prompt("Short description (optional):", "");
    const id = "t" + Date.now();
    const newTask = { id, title, desc: desc || "Added by user", due: addDaysISO(7), difficulty: "Medium", completed: false, completedAt: null };
    setTasks(prev => [newTask, ...prev]);
  };

  const handleResumeUpload = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    setResumeFile({ name: f.name, time: new Date().toISOString() });
    alert("Resume saved locally (dev).");
  };

  const scheduleMock = () => {
    const date = window.prompt("Enter mock interview date (YYYY-MM-DD):", addDaysISO(7));
    if (!date) return;
    const entry = { id: "m" + Date.now(), date, type: "Mock Interview", created: new Date().toISOString() };
    setMocks(prev => [entry, ...prev]);
    alert(`Mock scheduled on ${date}`);
  };

  const clearMocks = () => {
    if (!window.confirm("Clear all scheduled mocks?")) return;
    setMocks([]);
  };

  const openResource = (link) => {
    if (!link) return alert("No resource available");
    window.open(link, "_blank", "noopener,noreferrer");
  };

  /* Quick online practice shortcuts */
  const openLeetcode = () => openResource("https://leetcode.com/problemset/all/");
  const openHackerRank = () => openResource("https://www.hackerrank.com/dashboard");
  const openCodeChef = () => openResource("https://www.codechef.com/");

  /* ---------- Quick Mock quiz (sample) ---------- */
  const startQuiz = () => {
    setShowQuiz(true);
    setQuizStarted(true);
    setQuizTimeLeft(60);
    setQuizAnswers({});
    if (quizTimerRef.current) clearInterval(quizTimerRef.current);
    quizTimerRef.current = setInterval(() => {
      setQuizTimeLeft(t => {
        if (t <= 1) {
          clearInterval(quizTimerRef.current);
          setQuizStarted(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const answerQuiz = (idx, choice) => setQuizAnswers(prev => ({ ...prev, [idx]: choice }));

  const submitQuiz = () => {
    if (quizTimerRef.current) clearInterval(quizTimerRef.current);
    setQuizStarted(false);
    setShowQuiz(false);
    const q = sampleQuizQuestions();
    const correct = q.reduce((acc, qq, i) => acc + ((quizAnswers[i] === qq.answer) ? 1 : 0), 0);
    alert(`Quick Mock Result: ${correct} / ${q.length}`);
  };

  /* ---------- NEW RESOURCE PLAYLIST HUB ---------- */

const RESOURCE_CATEGORIES = [
  {
    category: "Aptitude & Reasoning",
    items: [
      {
        title: "IndiaBix – Aptitude Practice",
        link: "https://www.indiabix.com/aptitude/questions-and-answers/",
      },
      {
        title: "Aptitude & Reasoning Full Playlist",
        link: "https://www.youtube.com/playlist?list=PL7C-DWw0pE6e6sFh5xVQGq2pY5rW5fH7E",
      },
    ],
  },
  {
    category: "DSA & Coding",
    items: [
      {
        title: "Striver A2Z DSA Course",
        link: "https://takeuforward.org/strivers-a2z-dsa-course/",
      },
      {
        title: "Abdul Bari – Data Structures",
        link: "https://www.youtube.com/playlist?list=PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O",
      },
      {
        title: "LeetCode Practice",
        link: "https://leetcode.com/problemset/all/",
      },
    ],
  },
  {
    category: "CS Fundamentals",
    items: [
      {
        title: "Operating Systems – Gate Smashers",
        link: "https://www.youtube.com/playlist?list=PLxCzCOWd7aiGFBD2-2joCpWOLUrDLvVV_",
      },
      {
        title: "DBMS – Gate Smashers",
        link: "https://www.youtube.com/playlist?list=PLxCzCOWd7aiFAN6I8CuViBuCdJgiOkT2Y",
      },
    ],
  },
  {
    category: "Interview & Resume",
    items: [
      {
        title: "HR Interview Questions Playlist",
        link: "https://www.youtube.com/playlist?list=PL9ooVrP1hQOGpY8mZ6Hn6zPz3nN0wE9WZ",
      },
      {
        title: "Resume Writing Guide",
        link: "https://www.livecareer.com/resources/resume-writing",
      },
    ],
  },
];
/* ---------- CONTROLLED EXTERNAL REDIRECT ---------- */
const openApprovedResource = (url) => {
  try {
    const parsed = new URL(url);

    const APPROVED_DOMAINS = [
      "leetcode.com",
      "hackerrank.com",
      "codechef.com",
      "geeksforgeeks.org",
      "indiabix.com",
      "freecodecamp.org",
      "livecareer.com",
      "pramp.com",
      "scaler.com",
      "youtube.com",
      "takeuforward.org",
    ];

    const allowed = APPROVED_DOMAINS.some(domain =>
      parsed.hostname.includes(domain)
    );

    if (!allowed) {
      alert("This external resource is restricted by the placement cell.");
      return;
    }

    window.open(url, "_blank", "noopener,noreferrer");
  } catch (err) {
    alert("Invalid resource link.");
  }
};


  /* ---------- UI ---------- */
  return (
    <div className="assign-page">
      <header className="assign-header card">
        <div>
          <h2>Placement Preparation — Assignments</h2>
          <p className="muted">Curated tasks, mock tests and resources to accelerate your placement readiness.</p>
        </div>

        <div className="assign-controls">
          <div className="progress-pill"><FaCheckCircle /> <strong>{progressPct}%</strong> Complete</div>
          <div className="streak-pill">🔥 Streak: <strong>{progress.streak || 0}</strong></div>
          <button className="btn" onClick={addTask}>+ Add Task</button>
          <button className="btn primary" onClick={startQuiz}><FaPlay /> Quick Mock</button>
        </div>
      </header>

      <main className="assign-grid">
        <section className="assign-left">
          <div className="card">
            <h3>Tasks</h3>

            <div className="task-toolbar" style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
              <button className="btn" onClick={() => { setTasks(defaultTasks()); }}>Reset starter tasks</button>
              <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
                <button className="btn" onClick={openLeetcode}>LeetCode</button>
                <button className="btn" onClick={openHackerRank}>HackerRank</button>
                <button className="btn" onClick={openCodeChef}>CodeChef</button>
              </div>
            </div>

            <ul className="task-list">
              {tasks.map(t => (
                <li key={t.id} className={`task-item ${t.completed ? "done" : ""}`}>
                  <div className="task-main">
                    <label className="task-checkbox" title="Mark complete">
                      <input type="checkbox" checked={t.completed} onChange={() => toggleComplete(t.id)} />
                    </label>

                    <div className="task-meta">
                      <div className="task-title">{t.title}</div>
                      <div className="task-desc muted">{t.desc}</div>
                      <div className="task-aux">
                        <span className="tag"><FaClock /> {t.due}</span>
                        <span className="tag">{t.difficulty}</span>
                        {t.completedAt && <span className="tag">Done {t.completedAt.slice(0,10)}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="task-actions">
                    <button className="btn" onClick={() => openResource(getTaskResourceLink(t.title))}>Resources <FaExternalLinkAlt style={{ marginLeft: 6 }} /></button>
                    <button className="btn ghost" onClick={() => removeTask(t.id)}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="card mt">
            <h3>Mocks & Schedule</h3>
            <div className="muted">Upcoming mock interviews</div>
            <ul className="mock-list">
              {mocks.length === 0 && <li className="muted">No mock interviews scheduled.</li>}
              {mocks.map(m => (
                <li key={m.id} className="mock-item">
                  <div><FaCalendarAlt /> {m.date} — {m.type}</div>
                </li>
              ))}
            </ul>

            <div style={{ marginTop: 12 }}>
              <button className="btn" onClick={scheduleMock}><FaUsers /> Schedule Mock</button>
              <button className="btn ghost" onClick={clearMocks} style={{ marginLeft: 8 }}>Clear</button>
            </div>
          </div>

          <div className="card mt">
            <h3>Learning Roadmap</h3>
            <p className="muted">Follow this short plan to prepare end-to-end for placements.</p>
            <ol>
              {ROADMAP.map(r => (
                <li key={r.id} style={{ marginBottom: 8 }}>
                  <a className="link" href={r.link} target="_blank" rel="noreferrer">{r.title} <FaExternalLinkAlt style={{ marginLeft: 6 }} /></a>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <aside className="assign-right">
          <div className="card">
            <h3>Resume & Upload</h3>
            <p className="muted">Upload latest resume to attach with applications or request AI feedback.</p>

            <div className="resume-upload">
              <input id="resumeUpload" type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} style={{ display: "none" }} />
              <label htmlFor="resumeUpload" className="btn"><FaUpload /> Upload Resume</label>
              {resumeFile && <div className="muted" style={{ marginTop: 8 }}>Saved: <strong>{resumeFile.name}</strong></div>}
            </div>

            <div style={{ marginTop: 12 }}>
              <button className="btn" onClick={() => alert("Resume scoring (demo) - connect your scorer later")}>Score Resume</button>
              <button className="btn ghost" style={{ marginLeft: 8 }} onClick={() => openResource("https://www.livecareer.com/resume-templates")}>
                <FaDownload /> Sample
              </button>
            </div>
          </div>

          <div className="card mt">
            <h3>Resources</h3>
            {RESOURCE_LINKS.map(r => (
              <div className="resource" key={r.id}>
                <div>
                  <div className="res-title"><FaBookOpen /> {r.title}</div>
                  <div className="muted small">{r.meta}</div>
                </div>
                <div>
                  <button className="btn" onClick={() => openResource(r.link)}>Open</button>
                </div>
              </div>
            ))}
          </div>

          <div className="card mt">
            <h3>Progress snapshot</h3>
            <div className="stat">
              <div className="label">Tasks completed</div>
              <div className="value">{completedCount}/{tasks.length}</div>
              <div className="progress"><div className="progress-bar" style={{ width: `${progressPct}%` }} /></div>
            </div>

            <div style={{ marginTop: 10 }}>
              <button className="btn" onClick={() => navigate("/dashboard/analytics")}>View Analytics</button>
            </div>
          </div>

          <div className="card mt">
            <h3>Weekly Activity</h3>
            <div className="muted small">Tasks completed in the last 7 days</div>

            <div className="week-chart" style={{ display: "flex", gap: 8, marginTop: 12, alignItems: "end", height: 80 }}>
              {last7Keys.map((k) => {
                const val = last7Counts[k];
                const pct = Math.round((val / Math.max(1, maxCount)) * 100);
                return (
                  <div key={k} title={`${k}: ${val}`} style={{ textAlign: "center", width: 28 }}>
                    <div className="bar" style={{ height: `${10 + pct * 0.6}px`, background: "linear-gradient(180deg,#8e58ff,#4a2bd6)", borderRadius: 6 }} />
                    <div className="small muted" style={{ marginTop: 6 }}>{k.slice(5)}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card mt">
            <h3>Practice Quick Links</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn" onClick={openLeetcode}>LeetCode</button>
              <button className="btn" onClick={openHackerRank}>HackerRank</button>
              <button className="btn" onClick={openCodeChef}>CodeChef</button>
              <button className="btn ghost" onClick={() => openResource("https://www.freecodecamp.org/")}>FreeCodeCamp</button>
            </div>
          </div>
          <div className="card mt">
  <h3>Skill-wise Resources</h3>
  <p className="muted">Curated playlists for placement preparation</p>

  {RESOURCE_CATEGORIES.map((cat, i) => (
    <div key={i} style={{ marginBottom: 14 }}>
      <strong>{cat.category}</strong>
      <ul>
        {cat.items.map((r, j) => (
          <li key={j}>
            <button
              className="link"
              onClick={() => openApprovedResource(r.link)}
            >
              {r.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  ))}
</div>
<div className="card mt">
  <h3>Preparation Milestones</h3>
  <ul>
    <li>✅ Resume Finalized</li>
    <li>⬜ Aptitude Basics Completed</li>
    <li>⬜ 150+ DSA Problems Solved</li>
    <li>⬜ Mock Interview Attended</li>
  </ul>
</div>
<div className="card mt">
  <h3>Placement Tip</h3>
  <blockquote className="muted">
    “Consistency beats intensity. One problem a day compounds.”
  </blockquote>
</div>
{/* ---------- SKILL-WISE RESOURCE HUB ---------- */}
<div className="card mt">
  <h3>Skill-wise Resources</h3>
  <p className="muted">Curated playlists & portals for placements</p>

  {RESOURCE_CATEGORIES.map((cat, i) => (
    <div key={i} style={{ marginBottom: 14 }}>
      <strong>{cat.category}</strong>
      <ul>
        {cat.items.map((r, j) => (
          <li key={j}>
            <button
              className="link"
              onClick={() => openApprovedResource(r.link)}
            >
              {r.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  ))}
</div>


        </aside>
      </main>

      {/* QUIZ MODAL */}
      {showQuiz && (
        <div className="quiz-modal" role="dialog" aria-modal="true">
          <div className="quiz-card">
            <div className="quiz-header">
              <h3>Quick Mock — Sample</h3>
              <div className="muted">Time left: {quizTimeLeft}s</div>
            </div>

            <div className="quiz-body">
              {sampleQuizQuestions().map((q, i) => (
                <div key={i} className="q-block">
                  <div className="q-text">{i + 1}. {q.q}</div>
                  <div className="opts">
                    {q.options.map((opt, j) => (
                      <button key={j} className={`opt ${quizAnswers[i] === j ? "chosen" : ""}`} onClick={() => answerQuiz(i, j)}>
                        {String.fromCharCode(65 + j)}. {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="quiz-actions">
              <button className="btn ghost" onClick={() => { setShowQuiz(false); setQuizStarted(false); if (quizTimerRef.current) clearInterval(quizTimerRef.current); }}>Close</button>
              <button className="btn primary" onClick={submitQuiz}>Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
