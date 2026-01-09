// src/components/jobs/Jobs.jsx
import React, { useState, useEffect, useMemo } from "react";
import "./Jobs.css";

import { getAuth } from "firebase/auth";
import {
  getFirestore,
  addDoc,
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  increment,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";

/* ---------------- MOCK JOB DATA (API READY) ---------------- */

const mockJobs = [
  {
    id: "job_1",
    company: "Nebula Systems",
    title: "Frontend Engineer",
    location: "Remote",
    type: "Full-time",
    experience: "1–3 yrs",
    salary: "₹6 – 10 LPA",
    postedDaysAgo: 2,
    about: "Build scalable React apps and UI systems.",
    skills: ["React", "JavaScript", "CSS", "Testing"],
    applyUrl: "https://example.com/apply/frontend",
  },
  {
    id: "job_2",
    company: "Atlas Cloud",
    title: "Backend Engineer",
    location: "Bengaluru",
    type: "Full-time",
    experience: "2–4 yrs",
    salary: "₹8 – 12 LPA",
    postedDaysAgo: 4,
    about: "Develop Node.js APIs and scalable services.",
    skills: ["Node.js", "SQL", "Docker", "Redis"],
    applyUrl: "https://example.com/apply/backend",
  },
  {
    id: "job_3",
    company: "PixelWave",
    title: "UI/UX Intern",
    location: "Hyderabad",
    type: "Internship",
    experience: "0–1 yrs",
    salary: "Stipend",
    postedDaysAgo: 1,
    about: "Design UI/UX flows and prototypes.",
    skills: ["Figma", "Prototyping", "Design Systems"],
    applyUrl: "https://example.com/apply/uiux",
  },
  {
  id: "job_4",
  company: "Infosys",
  title: "Systems Engineer",
  location: "Bengaluru",
  type: "Full-time",
  experience: "0–2 yrs",
  salary: "₹3.6 – 5 LPA",
  postedDaysAgo: 3,
  about:
    "Work on enterprise applications, client projects, and modern IT solutions.",
  skills: ["Java", "Python", "SQL", "Problem Solving"],
  applyUrl: "https://careers.infosys.com",
},
{
  id: "job_5",
  company: "TCS",
  title: "Graduate Trainee",
  location: "Chennai",
  type: "Full-time",
  experience: "0–1 yrs",
  salary: "₹3.3 – 7 LPA",
  postedDaysAgo: 2,
  about:
    "Join TCS as a fresher and work on digital transformation projects.",
  skills: ["C", "Java", "Aptitude", "Communication"],
  applyUrl: "https://www.tcs.com/careers",
},
{
  id: "job_6",
  company: "Wipro",
  title: "Project Engineer",
  location: "Hyderabad",
  type: "Full-time",
  experience: "0–2 yrs",
  salary: "₹3.5 – 6 LPA",
  postedDaysAgo: 4,
  about:
    "Deliver technology solutions and support enterprise clients globally.",
  skills: ["Java", "SQL", "Linux", "Aptitude"],
  applyUrl: "https://careers.wipro.com",
},
{
  id: "job_7",
  company: "Zoho Corp",
  title: "Software Developer",
  location: "Chennai",
  type: "Full-time",
  experience: "0–2 yrs",
  salary: "₹6 – 10 LPA",
  postedDaysAgo: 1,
  about:
    "Build scalable SaaS products used by millions of users worldwide.",
  skills: ["Java", "C++", "DSA", "Problem Solving"],
  applyUrl: "https://careers.zohocorp.com",
},
{
  id: "job_8",
  company: "Amazon",
  title: "Software Development Engineer – Intern",
  location: "Bengaluru",
  type: "Internship",
  experience: "Student",
  salary: "₹50,000 / month",
  postedDaysAgo: 2,
  about:
    "Work with Amazon teams to build high-scale distributed systems.",
  skills: ["Data Structures", "Algorithms", "Java", "AWS"],
  applyUrl: "https://www.amazon.jobs",
},
{
  id: "job_9",
  company: "Accenture",
  title: "Associate Software Engineer",
  location: "Pune",
  type: "Full-time",
  experience: "0–1 yrs",
  salary: "₹4.5 – 6.5 LPA",
  postedDaysAgo: 5,
  about:
    "Develop enterprise solutions and work with global clients.",
  skills: ["Java", "Spring", "SQL", "Cloud Basics"],
  applyUrl: "https://www.accenture.com/careers",
},
{
  id: "job_10",
  company: "Google",
  title: "Software Engineer – New Grad",
  location: "Hyderabad",
  type: "Full-time",
  experience: "0–1 yrs",
  salary: "₹25+ LPA",
  postedDaysAgo: 1,
  about:
    "Design, develop and maintain software used by billions of users.",
  skills: ["DSA", "C++", "Java", "System Design"],
  applyUrl: "https://careers.google.com",
},
{
  id: "job_11",
  company: "Flipkart",
  title: "Frontend Developer",
  location: "Bengaluru",
  type: "Full-time",
  experience: "1–3 yrs",
  salary: "₹10 – 14 LPA",
  postedDaysAgo: 3,
  about:
    "Build high-performance frontend experiences for e-commerce users.",
  skills: ["React", "JavaScript", "Redux", "Performance"],
  applyUrl: "https://www.flipkartcareers.com",
},
{
  id: "job_12",
  company: "Microsoft",
  title: "Software Engineer – Freshers",
  location: "Hyderabad",
  type: "Full-time",
  experience: "0–2 yrs",
  salary: "₹15 – 20 LPA",
  postedDaysAgo: 2,
  about:
    "Work on cloud, AI, and enterprise software products.",
  skills: ["C#", "Java", "Azure", "DSA"],
  applyUrl: "https://careers.microsoft.com",
}
];

/* ---------------- AI JOB RECOMMENDER (SAFE) ---------------- */

function recommendJobs(jobs, studentSkills = []) {
  if (!studentSkills.length) return [];

  return jobs
    .map((job) => {
      const matchedSkills = (job.skills || []).filter((s) =>
        studentSkills.map((x) => x.toLowerCase()).includes(s.toLowerCase())
      );

      const matchScore = job.skills?.length
        ? Math.round((matchedSkills.length / job.skills.length) * 100)
        : 0;

      return {
        ...job,
        matchScore,
        matchedSkills, // ✅ ALWAYS array
      };
    })
    .filter((j) => j.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5);
}

/* ---------------- LOCAL STORAGE HOOK ---------------- */

function useLocal(key, fallback) {
  const [state, setState] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);

  return [state, setState];
}

/* ---------------- JOBS COMPONENT ---------------- */

export default function Jobs() {
  const [jobs] = useState(mockJobs);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("All");
  const [type, setType] = useState("All");
  const [selected, setSelected] = useState(null);

  const [savedJobs, setSavedJobs] = useLocal("saved_jobs_v1", []);
  const [appliedJobs, setAppliedJobs] = useLocal("applied_jobs_v1", []);
  const [studentSkills, setStudentSkills] = useState([]);
  const toggleSaveJob = async (job) => {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) return alert("Please login");

  const db = getFirestore();
  const userRef = doc(db, "users", user.uid);

  const isSaved = savedJobs.includes(job.id);

  await updateDoc(userRef, {
    "jobs.savedJobs": isSaved
      ? arrayRemove(job.id)
      : arrayUnion(job.id),
    "jobs.savedCount": increment(isSaved ? -1 : 1),
  });

  setSavedJobs((prev) =>
    isSaved ? prev.filter((x) => x !== job.id) : [...prev, job.id]
  );
};


  /* ---------------- FETCH SKILLS FROM FIRESTORE ---------------- */

  useEffect(() => {
    async function fetchSkills() {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;

      const db = getFirestore();
      const snap = await getDoc(doc(db, "users", user.uid));

      if (snap.exists()) {
  const data = snap.data();
  setStudentSkills(data?.resume?.skills || []);

  // 🔥 ensure jobs object exists
  if (!data.jobs) {
    await setDoc(
      doc(db, "users", user.uid),
      {
        jobs: {
          appliedCount: 0,
          savedCount: 0,
          appliedJobs: [],
          savedJobs: [],
          lastAppliedAt: 0,
        },
      },
      { merge: true }
    );
  }
}

    }
    fetchSkills();
  }, []);

  /* ---------------- FILTERS ---------------- */

  const locations = useMemo(
    () => ["All", ...new Set(jobs.map((j) => j.location))],
    [jobs]
  );

  const types = useMemo(
    () => ["All", ...new Set(jobs.map((j) => j.type))],
    [jobs]
  );

  const filteredJobs = jobs.filter((j) => {
    const q = query.toLowerCase();
    const matchesQuery =
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      (j.skills || []).join(" ").toLowerCase().includes(q);

    return (
      matchesQuery &&
      (location === "All" || j.location === location) &&
      (type === "All" || j.type === type)
    );
  });

  /* ---------------- AI JOBS ---------------- */

  const aiRecommendedJobs = recommendJobs(jobs, studentSkills);

  /* ---------------- APPLY HANDLER ---------------- */

  const handleApply = async (job) => {
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) return alert("Please login");

    const db = getFirestore();

    await addDoc(collection(db, "jobApplications"), {
      userId: user.uid,
      jobId: job.id,
      title: job.title,
      company: job.company,
      appliedAt: serverTimestamp(),
    });

    await setDoc(
      doc(db, "users", user.uid),
      { jobs: { appliedCount: 0 } },
      { merge: true }
    );

    await updateDoc(doc(db, "users", user.uid), {
  "jobs.appliedCount": increment(1),
  "jobs.lastAppliedAt": Date.now(),
  "jobs.appliedJobs": arrayUnion(job.id),
});

    setAppliedJobs((p) => [...p, job.id]);
    window.open(job.applyUrl, "_blank");
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="jobs-page">
      <header className="jobs-header">
        <h1>Jobs & Opportunities</h1>
        <p className="muted">
          AI-powered job discovery based on your skills
        </p>

        <div className="jobs-controls">
          <input
            placeholder="Search role, company or skill"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <select value={location} onChange={(e) => setLocation(e.target.value)}>
            {locations.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>

          <select value={type} onChange={(e) => setType(e.target.value)}>
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </header>

      {/* 🤖 AI JOBS */}
      <section className="ai-recommended">
        <h3>🤖 AI-Recommended Jobs</h3>

        {aiRecommendedJobs.length === 0 ? (
          <p className="muted">Add resume skills to get recommendations</p>
        ) : (
          aiRecommendedJobs.map((job) => (
            <div key={job.id} className="ai-job-card">
              <strong>{job.title}</strong> – {job.company}
              <div className="muted">
                Match: {job.matchScore}% | Skills:{" "}
                {job.matchedSkills.join(", ")}
              </div>
            </div>
          ))
        )}
      </section>

      {/* JOB LIST */}
      {/* JOB LIST */}
<section className="jobs-list">
  {filteredJobs.map((job) => (
    <article
      key={job.id}
      className="job-card"
      onClick={() => setSelected(job)}
    >
      <h3>{job.title}</h3>
      <p className="muted">
        {job.company} • {job.location}
      </p>

      <div className="job-meta">
        <span>{job.type}</span>
        <span>{job.experience}</span>
        <span>{job.salary}</span>
      </div>

      <div className="job-actions">
        <button
          className="btn ghost"
          onClick={(e) => {
            e.stopPropagation();
            toggleSaveJob(job);
          }}
        >
          {savedJobs.includes(job.id) ? "Saved" : "Save"}
        </button>

        <button
          className="btn primary"
          disabled={appliedJobs.includes(job.id)}
          onClick={(e) => {
            e.stopPropagation();
            handleApply(job);
          }}
        >
          {appliedJobs.includes(job.id) ? "Applied" : "Apply"}
        </button>
      </div>
    </article>
  ))}
</section>


      {/* DETAILS */}
      <aside className="jobs-detail">
        {!selected ? (
          <p className="muted">Select a job to view details</p>
        ) : (
          <>
            <h2>{selected.title}</h2>
            <p className="muted">
              {selected.company} • {selected.location}
            </p>

            <h4>About</h4>
            <p>{selected.about}</p>

            <h4>Skills</h4>
            <div className="skill-list">
              {selected.skills.map((s) => (
                <span key={s} className="skill">
                  {s}
                </span>
              ))}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
